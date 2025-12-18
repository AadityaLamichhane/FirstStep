import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || '/api';
const api = axios.create({
	baseURL: API_URL + "/api",
	headers: {
		'Content-Type': 'application/json',
	},
});
api.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});
export const registerUser = async (name: string, email: string, password: string) => {
	const response = await api.post('/members', { name, email, password });
	return response.data;
};

export const loginUser = async (email: string, password: string) => {
	const response = await api.post('/members/login', { email, password });
	return response.data;
};
export const updateUser = async (userId: string, updates: string) => {
	const response = await api.patch(`/users/${userId}`, updates);
	return response.data;
};
export const changePin = async (userId: string, oldPin: string, newPin: string) => {
	const response = await api.patch(`/users/${userId}/pin`, { oldPin, newPin });
	return response.data;
};

// --- Clubs ---
export const getClubs = async (userId?: string) => {
	const response = userId ? await api.get(`/club?created_by=${userId}`) : await api.get('/club');
	console.log('This is the club returned in the  component');
	return response.data;
};

export const createClub = async (clubData: {
	name: string;
	club_number: string;
	district: string;
	area: string;
}) => {
	const response = await api.post('/club', clubData);
	return response.data;
};

export const joinClub = async (club_number: string) => {
	const response = await api.post('/club/join', { club_number });
	return response.data;
};

// --- Meetings ---
export const getMeetings = async () => {
	const response = await api.get(`/member/meetings`);
	console.log("meeting of the data is", response);
	return response.data;
};
export const getMyMeetings = async (memberId: string) => {
	const response = await api.get(`/member/meeting?member_id?=${memberId}`);
	console.log("meeting of the data is", response);
	return response.data;
}
export const createMeeting = async (clubId: string, meetingData: {
	meeting_number?: number;
	theme: string;
	meeting_date: string;
	start_time: string;
	tmod_id?: string;
	status?: string;
}) => {
	const response = await api.post(`/club/${clubId}/meetings`, meetingData);
	return response.data;
};

export const getMeetingDetails = async (meetingId: string) => {
	const response = await api.get(`/meetings/${meetingId}`);
	return response.data;
};

export const updateAgenda = async (meetingId: string, updates: string) => {
	const response = await api.patch(`/meetings/${meetingId}/agenda`, { updates });
	return response.data;
};

// --- Club Members ---
export const getClubMembers = async (clubId: string) => {
	const response = await api.get(`/club/${clubId}/members`);
	return response.data;
};
