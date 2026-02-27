import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        navigate('/dashboard');
      } else {
        const data = await response.json();
        setError(data.message || 'Signup failed.');
      }
    } catch (err) {
      setError('An error occurred.');
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm">
        <h2 className="text-4xl font-serif text-center text-stone-800 mb-8">Create an Account</h2>
        <div className="bg-white p-8 rounded-2xl shadow-md">
        
        <form onSubmit={handleSubmit}>
          {error && <p className="text-red-500 text-center mb-4 text-sm">{error}</p>}
          <div className="mb-4">
            <label className="block text-stone-600 mb-2 text-sm" htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-stone-600 mb-2 text-sm" htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full py-3 bg-stone-800 text-white rounded-lg hover:bg-stone-900 transition-colors duration-300">Sign Up</button>
        </form>
      </div>
        <p className="text-center text-stone-600 mt-6">
          Already have an account? <Link to="/login" className="text-stone-800 font-medium hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
