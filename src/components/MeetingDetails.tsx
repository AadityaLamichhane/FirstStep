import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Calendar, Clock, User, Edit2, Save, X } from 'lucide-react';

interface Meeting {
  id: string;
  meeting_number: number;
  theme: string;
  meeting_date: string;
  start_time: string;
  status: string;
  tmod: {
    id: string;
    name: string;
  } | null;
}

interface AgendaItem {
  id: string;
  sequence: number;
  role: string;
  allocated_time: number;
  assigned_member: {
    id: string;
    name: string;
  } | null;
}

interface ClubMember {
  id: string;
  name: string;
}

interface MeetingDetailsProps {
  meetingId: string;
  onBack: () => void;
}

export function MeetingDetails({ meetingId, onBack }: MeetingDetailsProps) {
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);
  const [members, setMembers] = useState<ClubMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMeetingDetails();
  }, [meetingId]);

  const loadMeetingDetails = async () => {
    setLoading(true);
    try {
      const { data: meetingData } = await supabase
        .from('meetings')
        .select(`
          id,
          meeting_number,
          theme,
          meeting_date,
          start_time,
          status,
          club_id,
          tmod:tmod_id (id, name)
        `)
        .eq('id', meetingId)
        .single();

      if (meetingData) {
        setMeeting(meetingData as unknown as Meeting);

        const { data: agendaData } = await supabase
          .from('agenda_items')
          .select(`
            id,
            sequence,
            role,
            allocated_time,
            assigned_member:assigned_to (id, name)
          `)
          .eq('meeting_id', meetingId)
          .order('sequence');

        if (agendaData) {
          setAgendaItems(agendaData as unknown as AgendaItem[]);
        }

        const { data: membersData } = await supabase
          .from('club_members')
          .select('id, name')
          .eq('club_id', (meetingData as any).club_id)
          .order('name');

        if (membersData) {
          setMembers(membersData);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const item of agendaItems) {
        await supabase
          .from('agenda_items')
          .update({
            role: item.role,
            allocated_time: item.allocated_time,
            assigned_to: item.assigned_member?.id || null,
          })
          .eq('id', item.id);
      }

      setEditMode(false);
      await loadMeetingDetails();
    } finally {
      setSaving(false);
    }
  };

  const updateAgendaItem = (index: number, field: string, value: string | number) => {
    setAgendaItems((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          if (field === 'assigned_to') {
            const member = members.find((m) => m.id === value);
            return {
              ...item,
              assigned_member: member ? { id: member.id, name: member.name } : null,
            };
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="text-gray-600">Loading meeting details...</div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="text-gray-600">Meeting not found</div>
      </div>
    );
  }

  const totalTime = agendaItems.reduce((sum, item) => sum + item.allocated_time, 0);

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Meetings
      </button>

      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                Meeting #{meeting.meeting_number}
              </span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                meeting.status === 'completed' ? 'bg-green-100 text-green-800' :
                meeting.status === 'published' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {meeting.status}
              </span>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 mb-4">{meeting.theme}</h2>

            <div className="flex flex-wrap gap-4 text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {new Date(meeting.meeting_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                {meeting.start_time}
              </div>
              {meeting.tmod && (
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  TMOD: {meeting.tmod.name}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Total: {totalTime} minutes
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            {!editMode ? (
              <button
                onClick={() => setEditMode(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setEditMode(false);
                    loadMeetingDetails();
                  }}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Time
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Agenda
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Assigned To
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Allocated Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {agendaItems.map((item, index) => {
                const startMinutes = agendaItems
                  .slice(0, index)
                  .reduce((sum, i) => sum + i.allocated_time, 0);
                const baseTime = new Date(`2000-01-01T${meeting.start_time}`);
                baseTime.setMinutes(baseTime.getMinutes() + startMinutes);
                const timeString = baseTime.toTimeString().slice(0, 5);

                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap font-medium">
                      {timeString}
                    </td>
                    <td className="px-4 py-3">
                      {editMode ? (
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) => updateAgendaItem(index, 'role', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                        />
                      ) : (
                        <span className="text-sm text-gray-900">{item.role}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editMode ? (
                        <select
                          value={item.assigned_member?.id || ''}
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
                      ) : (
                        <span className="text-sm text-gray-700">
                          {item.assigned_member?.name || 'Unassigned'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editMode ? (
                        <input
                          type="number"
                          value={item.allocated_time}
                          onChange={(e) =>
                            updateAgendaItem(index, 'allocated_time', parseInt(e.target.value))
                          }
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500"
                          min="1"
                        />
                      ) : (
                        <span className="text-sm text-gray-700">{item.allocated_time} mins</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
