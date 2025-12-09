import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MeetingList } from './MeetingList';
import { CreateMeeting } from './CreateMeeting';
import { LogOut, Plus, Building2 } from 'lucide-react';

interface Club {
  id: string;
  name: string;
  club_number: string;
  district: string;
  division: string;
  area: string;
}

export function Dashboard() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [showCreateMeeting, setShowCreateMeeting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { signOut } = useAuth();

  useEffect(() => {
    loadClubs();
  }, []);

  const loadClubs = async () => {
    try {
      const { data: memberships } = await supabase
        .from('club_members')
        .select('club_id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id);

      if (memberships && memberships.length > 0) {
        const clubIds = memberships.map((m) => m.club_id);
        const { data: clubsData } = await supabase
          .from('clubs')
          .select('*')
          .in('id', clubIds);

        if (clubsData) {
          setClubs(clubsData);
          setSelectedClub(clubsData[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (showCreateMeeting && selectedClub) {
    return (
      <CreateMeeting
        club={selectedClub}
        onBack={() => setShowCreateMeeting(false)}
        onComplete={() => {
          setShowCreateMeeting(false);
          window.location.reload();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Toastmasters Agenda Builder</h1>
              {selectedClub && (
                <p className="text-sm text-gray-600 mt-1">
                  {selectedClub.name} - Area {selectedClub.area}, Division {selectedClub.division}
                </p>
              )}
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {clubs.length > 1 && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Club
            </label>
            <select
              value={selectedClub?.id || ''}
              onChange={(e) => {
                const club = clubs.find((c) => c.id === e.target.value);
                setSelectedClub(club || null);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {clubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name} ({club.club_number})
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedClub ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Meetings</h2>
              <button
                onClick={() => setShowCreateMeeting(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create Meeting
              </button>
            </div>

            <MeetingList clubId={selectedClub.id} />
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Clubs Found</h3>
            <p className="text-gray-600">You need to create or join a club to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
