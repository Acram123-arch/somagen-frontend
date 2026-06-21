import { useChatStore} from './state'; // Assuming your store works in React
import Phy from '../assets/physics.png'
import Chem from '../assets/chemistry.png';
import Bio from '../assets/biology.png';
import Math from '../assets/mathematics.png';
const data = [
    {
        image: Phy, // Web uses path strings or imports
        subject: 'Physics',
        description: "From mastering Newton's laws of motion to tackling thermodynamics.",
        id: 0
    },
    {
        image: Chem,
        subject: 'Chemistry',
        description: 'Need help understanding chemical reactions, molecular structures, or prepping for a chemistry exam?',
        id: 1
    },
    {
        image: Bio,
        subject: 'Biology',
        description: 'Struggling with evolution, ecosystems, or the human body? Master key biology concepts with clear explanations and interactive learning.',
        id: 2
    },
    {
        image: Math,
        subject: 'Mathematics',
        description: 'From algebra to calculus, get step-by-step solutions and explanations to conquer your math challenges.',
        id: 3
    }
];

const Subjects = () => {
    const setSubject = useChatStore((state) => state.setSubject);
    const reset = useChatStore((state)=>state.reset)

    return (
        <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-[Poppins] pb-10">
        
        {/* Header Section */}
        <div className="w-[94%] mx-auto flex items-center justify-between pt-10 pb-6">
            <p className="text-3xl font-[sans-serif] font-extrabold text-black dark:text-white">
            Singularity
            </p>
        </div>

        {/* Banner Card */}
        <div className="w-[94%] mx-auto bg-white dark:bg-gray-800 p-4 rounded-lg 
        shadow-sm mb-6">
            <h2 className="text-left text-2xl font-semibold text-gray-900 dark:text-white mb-1">
            Learning That Sticks
            </h2>
            <p className="text-left font-[sans-serif] text-gray-600 dark:text-gray-300 text-sm sm:text-base">
            Waiting for class hours? Singularity to help you crush your exams. Check it out below
            </p>
        </div>

        {/* Subjects Grid (Replaces FlatList) */}
        <div className="w-[94%] mx-auto grid md:grid-cols-2 grid-cols-1 h-200 md:h-100 gap-4">
            {data.map((item) => (
            <button
                key={item.id}
                onClick={() => {setSubject(item.subject);reset()}}
                className="flex flex-col items-center bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-transparent hover:border-blue-500 
                transition-all shadow-sm active:scale-95 h-100"
            >
                {/* Subject Image */}
                <div className="w-[96%] h-80 md:h-70 overflow-hidden mt-2 rounded-2xl">
                <img
                    src={item.image}
                    alt={item.subject}
                    className="w-full h-full object-cover"
                />
                </div>

                {/* Subject Text */}
                <div className="w-full p-3 text-left">
                <span className="font-[sans-serif] text-lg font-semibold text-gray-900 dark:text-white">
                    {item.subject}
                </span>
                {/* Optional Description (commented out in your original code) */}
                {<p className="font-[sans-serif] text-sm text-gray-500 line-clamp-2">{item.description}</p>}
                </div>
            </button>
            ))}
        </div>
        </div>
    );
};

export default Subjects;
