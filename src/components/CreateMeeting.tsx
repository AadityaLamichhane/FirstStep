import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Sparkles } from 'lucide-react';

interface Club {
  id: string;
  name: string;
}

interface ClubMember {
  id: string;
  name: string;
}

interface CreateMeetingProps {
  club: Club;
  onBack: () => void;
  onComplete: () => void;
}

const DEFAULT_AGENDA_TEMPLATE = [
  { role: 'Sergeant at Arms prepares the meeting, greets guests', allocated_time: 2 },
  { role: 'Presiding Officer calls meeting to order and welcomes guests', allocated_time: 5 },
  { role: 'TMoD introduces the theme and calls on meeting roles', allocated_time: 3 },
  { role: 'Timer explains the timing rules', allocated_time: 2 },
  { role: 'Grammarian explains word of the day', allocated_time: 2 },
  { role: 'Ah-Counter explains their role', allocated_time: 1 },
  { role: 'Table Topics Master conducts impromptu speaking session', allocated_time: 15 },
  { role: 'General Evaluator introduces evaluation team', allocated_time: 2 },
  { role: 'Prepared Speech 1', allocated_time: 7 },
  { role: 'Prepared Speech 2', allocated_time: 7 },
  { role: 'Evaluator for Speech 1', allocated_time: 3 },
  { role: 'Evaluator for Speech 2', allocated_time: 3 },
  { role: 'Timer Report', allocated_time: 2 },
  { role: 'Grammarian Report', allocated_time: 2 },
  { role: 'Ah-Counter Report', allocated_time: 2 },
  { role: 'General Evaluator Report', allocated_time: 3 },
  { role: 'TMoD closing remarks', allocated_time: 2 },
  { role: 'Presiding Officer adjourns the meeting', allocated_time: 1 },
];

export function CreateMeeting({ club, onBack, onComplete }: CreateMeetingProps) {
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const [meetingData, setMeetingData] = useState({
    meeting_number: 1,
    theme: '',
    meeting_date: '',
    start_time: '17:30',
    tmod_id: '',
  });

  const [agendaItems, setAgendaItems] = useState(
    DEFAULT_AGENDA_TEMPLATE.map((item, index) => ({
      ...item,
      sequence: index + 1,
      assigned_to: '',
    }))
  );

  useEffect(() => {
    loadMembers();
    loadNextMeetingNumber();
  }, []);

  const loadMembers = async () => {
    const { data } = await supabase
      .from('club_members')
      .select('id, name')
      .eq('club_id', club.id)
      .order('name');

    if (data) {
      setMembers(data);
    }
  };

  const loadNextMeetingNumber = async () => {
    const { data } = await supabase
      .from('meetings')
      .select('meeting_number')
      .eq('club_id', club.id)
      .order('meeting_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setMeetingData((prev) => ({
        ...prev,
        meeting_number: data.meeting_number + 1,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: meeting, error: meetingError } = await supabase
        .from('meetings')
        .insert({
          club_id: club.id,
          ...meetingData,
          tmod_id: meetingData.tmod_id || null,
          created_by: user?.id,
          status: 'draft',
        })
        .select()
        .single();

      if (meetingError) throw meetingError;

      const agendaInserts = agendaItems.map((item) => ({
        meeting_id: meeting.id,
        sequence: item.sequence,
        role: item.role,
        assigned_to: item.assigned_to || null,
        allocated_time: item.allocated_time,
      }));

      const { error: agendaError } = await supabase
        .from('agenda_items')
        .insert(agendaInserts);

      if (agendaError) throw agendaError;

      onComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  const updateAgendaItem = (index: number, field: string, value: string | number) => {
    setAgendaItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-8 h-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">Create Meeting</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Meeting Details</h3>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Number
                  </label>
                  <input
                    type="number"
                    required
                    value={meetingData.meeting_number}
                    onChange={(e) =>
                      setMeetingData({ ...meetingData, meeting_number: parseInt(e.target.value) })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Theme
                  </label>
                  <input
                    type="text"
                    required
                    value={meetingData.theme}
                    onChange={(e) => setMeetingData({ ...meetingData, theme: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Underappreciated Champions"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Date
                  </label>
                  <input
                    type="date"
                    required
                    value={meetingData.meeting_date}
                    onChange={(e) => setMeetingData({ ...meetingData, meeting_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={meetingData.start_time}
                    onChange={(e) => setMeetingData({ ...meetingData, start_time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Toastmaster of the Day (Optional)
                  </label>
                  <select
                    value={meetingData.tmod_id}
                    onChange={(e) => setMeetingData({ ...meetingData, tmod_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select TMOD</option>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Agenda Items</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Time
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Assigned To
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Minutes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {agendaItems.map((item, index) => {
                      const startMinutes = agendaItems
                        .slice(0, index)
                        .reduce((sum, i) => sum + i.allocated_time, 0);
                      const baseTime = new Date(`2000-01-01T${meetingData.start_time}`);
                      baseTime.setMinutes(baseTime.getMinutes() + startMinutes);
                      const timeString = baseTime.toTimeString().slice(0, 5);

                      return (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                            {timeString}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={item.role}
                              onChange={(e) => updateAgendaItem(index, 'role', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={item.assigned_to}
                              onChange={(e) => updateAgendaItem(index, 'assigned_to', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="">Unassigned</option>
                              {members.map((member) => (
                                <option key={member.id} value={member.id}>
                                  {member.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={item.allocated_time}
                              onChange={(e) =>
                                updateAgendaItem(index, 'allocated_time', parseInt(e.target.value))
                              }
                              className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                              min="1"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
              >
                {loading ? 'Creating Meeting...' : 'Create Meeting'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
