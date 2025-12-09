import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Calendar, Clock, User, ChevronRight } from 'lucide-react';
import { MeetingDetails } from './MeetingDetails';

interface Meeting {
  id: string;
  meeting_number: number;
  theme: string;
  meeting_date: string;
  start_time: string;
  status: string;
  tmod: {
    name: string;
  } | null;
}

interface MeetingListProps {
  clubId: string;
}

export function MeetingList({ clubId }: MeetingListProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeetings();
  }, [clubId]);

  const loadMeetings = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('meetings')
        .select(`
          id,
          meeting_number,
          theme,
          meeting_date,
          start_time,
          status,
          tmod:tmod_id (name)
        `)
        .eq('club_id', clubId)
        .order('meeting_date', { ascending: false });

      if (data) {
        setMeetings(data as unknown as Meeting[]);
      }
    } finally {
      setLoading(false);
    }
  };

  if (selectedMeeting) {
    return (
      <MeetingDetails
        meetingId={selectedMeeting}
        onBack={() => setSelectedMeeting(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="text-gray-600">Loading meetings...</div>
      </div>
    );
  }

  if (meetings.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No Meetings Yet</h3>
        <p className="text-gray-600">Create your first meeting to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {meetings.map((meeting) => (
        <button
          key={meeting.id}
          onClick={() => setSelectedMeeting(meeting.id)}
          className="w-full bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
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

              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {meeting.theme}
              </h3>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(meeting.meeting_date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {meeting.start_time}
                </div>
                {meeting.tmod && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    TMOD: {meeting.tmod.name}
                  </div>
                )}
              </div>
            </div>

            <ChevronRight className="w-6 h-6 text-gray-400" />
          </div>
        </button>
      ))}
    </div>
  );
}
