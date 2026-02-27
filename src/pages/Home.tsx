import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="mb-8">
        <BookOpen className="w-24 h-24 text-stone-400" />
      </div>
      <h1 className="text-6xl font-serif text-stone-800 mb-4">
        Daily Journal
      </h1>
      <p className="max-w-xl text-lg text-stone-600 mb-10">
        A quiet, private space for your thoughts, reflections, and memories.
        Capture your day, organize your mind.
      </p>
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <Link 
          to="/login" 
          className="px-10 py-3 bg-stone-800 text-white rounded-full hover:bg-stone-900 transition-colors duration-300 text-lg"
        >
          Login
        </Link>
        <Link 
          to="/signup" 
          className="px-10 py-3 bg-white text-stone-800 border border-stone-200 rounded-full hover:bg-stone-100 transition-colors duration-300 text-lg"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
