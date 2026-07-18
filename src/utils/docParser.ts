import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, HeadingLevel, AlignmentType } from "docx";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";

// --- CUSTOM AST-TO-DOCX PARSER ---
export const generateDocxBlob = async (markdown: string) => {
  // 1. Parse Markdown into an Abstract Syntax Tree (AST)
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkMath);

    const ast = processor.parse(markdown);
    const docElements: (Paragraph | Table)[] = [];

    // 2. RECURSIVE HELPER: Correctly handles nested styles (e.g. Bold + Italic text)
    // This fixes the bug where "Item" and "Tasks" were disappearing!
    const processInlineNodes = (nodes: any[], inheritedStyles: any = {}): TextRun[] => {
        return nodes.flatMap(node => {
        switch (node.type) {
            case "text":
            return [new TextRun({ text: node.value, ...inheritedStyles })];
            
            case "strong":
            // Bold nodes have children, not values. We recursively apply bold to the children.
            return processInlineNodes(node.children, { ...inheritedStyles, bold: true });
            
            case "emphasis":
            return processInlineNodes(node.children, { ...inheritedStyles, italics: true });
            
            case "link":
            return processInlineNodes(node.children, { ...inheritedStyles, color: "0563C1", underline: { type: "single" } });
            
            case "inlineCode":
            return [new TextRun({ text: node.value, font: "Courier New", shading: { type: "clear", fill: "F3F4F6", color: "auto" }, ...inheritedStyles })];
            
            case "inlineMath":
            return [new TextRun({ text: node.value, font: "Cambria Math", italics: true, ...inheritedStyles })];
            
            default:
            return [];
        }
        });
    };

    // 3. Traverse the AST and map to Word Document Elements
    for (const node of ast.children) {
        switch (node.type) {
        case "paragraph":
            docElements.push(
            new Paragraph({
                children: processInlineNodes(node.children),
                spacing: { after: 120 },
            })
            );
            break;

        case "heading":
            docElements.push(
            new Paragraph({
                children: processInlineNodes(node.children),
                heading: HeadingLevel[`HEADING_${Math.min(node.depth, 6)}` as keyof typeof HeadingLevel],
                spacing: { before: 240, after: 120 },
            })
            );
            break;

        case "math": // Display Math ($$)
            const mathLines = node.value.split("\n");
            const mathRuns = mathLines.flatMap((mLine: string, index: number) => {
            const runs = [new TextRun({ text: mLine, font: "Cambria Math", italics: true })];
            if (index < mathLines.length - 1) runs.push(new TextRun({ break: 1 }));
            return runs;
            });

            docElements.push(
            new Paragraph({
                children: mathRuns,
                alignment: AlignmentType.CENTER,
                spacing: { before: 120, after: 120 },
            })
            );
            break;

        case "code":
            const codeLines = node.value.split("\n");
            const codeRuns = codeLines.flatMap((cLine: string, index: number) => {
            const runs = [new TextRun({ text: cLine, font: "Courier New", size: 20 })];
            if (index < codeLines.length - 1) runs.push(new TextRun({ break: 1 }));
            return runs;
            });

            docElements.push(
            new Paragraph({
                children: codeRuns,
                spacing: { before: 120, after: 120 },
                shading: { type: "clear", fill: "F3F4F6", color: "auto" },
            })
            );
            break;

        case "list":
            const isNum = node.ordered;
            node.children.forEach((listItem: any) => {
            listItem.children.forEach((listPara: any) => {
                if (listPara.type === "paragraph") {
                docElements.push(
                    new Paragraph({
                    children: processInlineNodes(listPara.children),
                    numbering: {
                        reference: isNum ? "num-list" : "bull-list",
                        level: 0,
                    },
                    spacing: { after: 80 },
                    })
                );
                }
            });
            });
            break;

        case "table":
            const tableRows = node.children.map((row: any, rowIndex: number) => {
            const tableCells = row.children.map((cell: any) => {
                return new TableCell({
                children: [new Paragraph({ children: processInlineNodes(cell.children) })],
                shading: rowIndex === 0 ? { fill: "F3F4F6", type: "clear", color: "auto" } : undefined,
                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                });
            });
            return new TableRow({ children: tableCells });
            });

            docElements.push(
            new Table({
                rows: tableRows,
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                left: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                right: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "E5E7EB" },
                },
            })
            );
            docElements.push(new Paragraph({ spacing: { after: 120 } }));
            break;

        case "blockquote":
            node.children.forEach((quotePara: any) => {
            if (quotePara.type === "paragraph") {
                docElements.push(
                new Paragraph({
                    children: processInlineNodes(quotePara.children),
                    indent: { left: 720 },
                    spacing: { before: 120, after: 120 },
                })
                );
            }
            });
            break;
        }
    }

    // 4. Construct the final Word Document
    const doc = new Document({
        // Added clean default styles for Headings so they don't rely on Word's arbitrary defaults
        styles: {
        default: {
            heading1: { run: { size: 32, bold: true, color: "111827" } },
            heading2: { run: { size: 28, bold: true, color: "111827" } },
            heading3: { run: { size: 24, bold: true, color: "111827" } },
            heading4: { run: { size: 20, bold: true, color: "111827" } },
        }
        },
        numbering: {
        config: [
            {
            reference: "bull-list",
            levels: [{ level: 0, format: "bullet", text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }],
            },
            {
            reference: "num-list",
            levels: [{ level: 0, format: "decimal", text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }],
            },
        ],
        },
        sections: [{ children: docElements }],
    });

    return await Packer.toBlob(doc);
    };