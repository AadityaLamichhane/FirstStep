import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Building2, Users } from 'lucide-react';

interface ClubSetupProps {
  onComplete: () => void;
}

export function ClubSetup({ onComplete }: ClubSetupProps) {
  const [mode, setMode] = useState<'choose' | 'create' | 'join'>('choose');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const [clubData, setClubData] = useState({
    name: '',
    club_number: '',
    district: '',
    division: '',
    area: '',
    chartered_date: '',
  });

  const [joinClubNumber, setJoinClubNumber] = useState('');

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: club, error: clubError } = await supabase
        .from('clubs')
        .insert({
          ...clubData,
          created_by: user?.id,
        })
        .select()
        .single();

      if (clubError) throw clubError;

      const { data: profile } = await supabase
        .from('profiles')
        .select('name, email')
        .eq('id', user?.id)
        .single();

      await supabase.from('club_members').insert({
        club_id: club.id,
        user_id: user?.id,
        name: profile?.name || '',
        email: profile?.email || '',
        is_guest: false,
      });

      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create club');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClub = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: club, error: clubError } = await supabase
        .from('clubs')
        .select('id')
        .eq('club_number', joinClubNumber)
        .maybeSingle();

      if (clubError) throw clubError;
      if (!club) throw new Error('Club not found');

      const { data: profile } = await supabase
        .from('profiles')
        .select('name, email')
        .eq('id', user?.id)
        .single();

      await supabase.from('club_members').insert({
        club_id: club.id,
        user_id: user?.id,
        name: profile?.name || '',
        email: profile?.email || '',
        is_guest: false,
      });

      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join club');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'choose') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Toastmasters</h2>
          <p className="text-gray-600 mb-8">Get started by creating or joining a club</p>

          <div className="grid md:grid-cols-2 gap-6">
            <button
              onClick={() => setMode('create')}
              className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <Building2 className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Create a Club</h3>
                <p className="text-gray-600 text-sm">
                  Start a new Toastmasters club and invite members
                </p>
              </div>
            </button>

            <button
              onClick={() => setMode('join')}
              className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Join a Club</h3>
                <p className="text-gray-600 text-sm">
                  Join an existing club using the club number
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8">
          <button
            onClick={() => setMode('choose')}
            className="text-blue-600 hover:text-blue-700 mb-6 text-sm font-medium"
          >
            ← Back
          </button>

          <h2 className="text-3xl font-bold text-gray-900 mb-6">Create Your Club</h2>

          <form onSubmit={handleCreateClub} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Club Name
                </label>
                <input
                  type="text"
                  required
                  value={clubData.name}
                  onChange={(e) => setClubData({ ...clubData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Agenda Toastmasters Club"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Club Number
                </label>
                <input
                  type="text"
                  required
                  value={clubData.club_number}
                  onChange={(e) => setClubData({ ...clubData, club_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="12345"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  District
                </label>
                <input
                  type="text"
                  required
                  value={clubData.district}
                  onChange={(e) => setClubData({ ...clubData, district: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="41"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Division
                </label>
                <input
                  type="text"
                  required
                  value={clubData.division}
                  onChange={(e) => setClubData({ ...clubData, division: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="C"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Area
                </label>
                <input
                  type="text"
                  required
                  value={clubData.area}
                  onChange={(e) => setClubData({ ...clubData, area: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="5"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Chartered Date (Optional)
              </label>
              <input
                type="date"
                value={clubData.chartered_date}
                onChange={(e) => setClubData({ ...clubData, chartered_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
            >
              {loading ? 'Creating Club...' : 'Create Club'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <button
          onClick={() => setMode('choose')}
          className="text-blue-600 hover:text-blue-700 mb-6 text-sm font-medium"
        >
          ← Back
        </button>

        <h2 className="text-3xl font-bold text-gray-900 mb-6">Join a Club</h2>

        <form onSubmit={handleJoinClub} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Club Number
            </label>
            <input
              type="text"
              required
              value={joinClubNumber}
              onChange={(e) => setJoinClubNumber(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter club number"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
          >
            {loading ? 'Joining Club...' : 'Join Club'}
          </button>
        </form>
      </div>
    </div>
  );
}
