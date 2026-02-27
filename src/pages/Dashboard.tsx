import { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user]);

  const fetchEntries = async () => {
    const response = await fetch('/api/entries');
    const data = await response.json();
    setEntries(data);
  };

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    const form = e.target;
    const date = form.date.value;
    const content = form.content.value;
    const response = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, content }),
    });
    if (response.ok) {
      fetchEntries();
      form.reset();
    }
  };

  const handleDelete = async (id) => {
    const response = await fetch(`/api/entries/${id}`, { method: 'DELETE' });
    if (response.ok) {
      fetchEntries();
    }
  };

  const handleEdit = (entry) => {
    // For simplicity, we'll just log the entry to be edited.
    // A full implementation would use a modal or a separate edit form.
    console.log('Editing entry:', entry);
    setEditingEntry(entry);
  };

  const handleUpdateEntry = async (e) => {
    e.preventDefault();
    if (!editingEntry) return;

    const form = e.target;
    const date = form.date.value;
    const content = form.content.value;

    const response = await fetch(`/api/entries/${editingEntry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, content }),
    });

    if (response.ok) {
      setEditingEntry(null);
      fetchEntries();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    navigate('/');
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-100 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-serif text-stone-800">My Journal</h1>
          <div className="flex items-center">
            {user && <span className="mr-4 text-stone-600 hidden sm:block">{user.email}</span>}
            <button onClick={handleLogout} className="px-4 py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-900 transition-colors duration-300 text-sm">Logout</button>
          </div>
        </div>
      </header>
      <main className="py-10">
        <div className="max-w-5xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          <div className="md:col-span-1">
            <div className="bg-white shadow-md rounded-2xl p-6 sticky top-28">
              <h2 className="text-2xl font-serif mb-4 text-stone-800">New Entry</h2>
              <form onSubmit={handleCreateEntry}>
                <div className="mb-4">
                  <label htmlFor="date" className="block text-sm font-medium text-stone-600 mb-1">Date</label>
                  <input type="date" id="date" name="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400" required />
                </div>
                <div className="mb-4">
                  <label htmlFor="content" className="block text-sm font-medium text-stone-600 mb-1">Today's Thoughts</label>
                  <textarea id="content" name="content" rows={8} className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400" required></textarea>
                </div>
                <button type="submit" className="w-full py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-900 transition-colors duration-300">Save Entry</button>
              </form>
            </div>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-2xl font-serif mb-4 text-stone-800 px-4 sm:px-0">Your Entries</h2>
            <div className="space-y-6">
              {loading && <p>Loading entries...</p>}
              {!loading && entries.length === 0 && (
                <div className="bg-white shadow-md rounded-2xl p-6 text-center text-stone-500">
                  <p>You haven't written any entries yet.</p>
                  <p className="text-sm mt-2">Use the form on the left to get started.</p>
                </div>
              )}
              {entries.map(entry => (
                <div key={entry.id} className="bg-white shadow-md rounded-2xl p-6">
                  <div className="flex justify-between items-start">
                    <p className="text-xl font-serif text-stone-800">{new Date(entry.date + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <div className="flex space-x-3">
                      <button onClick={() => handleEdit(entry)} className="text-sm text-stone-600 hover:text-stone-900 transition-colors duration-300">Edit</button>
                      <button onClick={() => handleDelete(entry.id)} className="text-sm text-red-600 hover:text-red-800 transition-colors duration-300">Delete</button>
                    </div>
                  </div>
                  <div className="mt-4 text-stone-700 whitespace-pre-wrap">{entry.content}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Modal isOpen={!!editingEntry} onClose={() => setEditingEntry(null)}>
        {editingEntry && (
          <form onSubmit={handleUpdateEntry}>
            <h2 className="text-2xl font-serif mb-6 text-stone-800">Edit Entry</h2>
            <div className="mb-4">
              <label htmlFor="edit-date" className="block text-sm font-medium text-stone-600 mb-1">Date</label>
              <input type="date" id="edit-date" name="date" defaultValue={editingEntry.date} className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400" required />
            </div>
            <div className="mb-4">
              <label htmlFor="edit-content" className="block text-sm font-medium text-stone-600 mb-1">Content</label>
              <textarea id="edit-content" name="content" rows={8} defaultValue={editingEntry.content} className="w-full px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400" required></textarea>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button type="button" onClick={() => setEditingEntry(null)} className="px-5 py-2 bg-stone-200 text-stone-800 rounded-lg hover:bg-stone-300 transition-colors duration-300">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-stone-800 text-white rounded-lg hover:bg-stone-900 transition-colors duration-300">Update</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
