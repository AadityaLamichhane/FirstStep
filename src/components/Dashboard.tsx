import { useEffect, useState } from 'react';
import { getClubs, joinClub, createClub } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { MeetingList } from './MeetingList';
import { CreateMeeting } from './CreateMeeting';
import { LogOut, Plus, Building2, UserPlus, AlertCircle, X } from 'lucide-react';
interface Club {
	id: string | number;
	name: string;
	club_number: string;
	district: string;
	division: string;
	area: string;
}
export function Dashboard() {
	const [myClubs, setMyClubs] = useState<Club[]>([]);
	const [availableClubs, setAvailableClubs] = useState<Club[]>([]);
	const [selectedClub, setSelectedClub] = useState<Club | null>(null);
	const [showCreateMeeting, setShowCreateMeeting] = useState(false);
	const [showCreateClub, setShowCreateClub] = useState(false);
	const [showJoinClub, setShowJoinClub] = useState(false);
	const [loading, setLoading] = useState(true);
	const [joiningClubId, setJoiningClubId] = useState<string | number | null>(null);
	const [creatingClub, setCreatingClub] = useState(false);
	const [error, setError] = useState('');
	const { signOut, user } = useAuth();
	// Club creation form
	const [clubForm, setClubForm] = useState({
		name: '',
		club_number: '',
		district: '',
		area: '',
		// chartered_date: '',
	});

	// Club join form
	const [joinClubNumber, setJoinClubNumber] = useState('');

	useEffect(() => {
		loadClubs();
	}, []);

	const loadClubs = async () => {
		try {
			const response = await getClubs(JSON.stringify(user?.id));
			const allClubs = response.data?.clubs || response.data?.items || [];
			// TODO: Filter clubs - separate joined and available clubs
			// For now, show all clubs as available to join
			setMyClubs(allClubs);
			setAvailableClubs(response); // get all the clubs with the created information
			setSelectedClub(allClubs[0] || null);
		} finally {
			setLoading(false);
		}
	};

	const handleSignOut = async () => {
		await signOut();
	};

	const handleJoinClub = async (clubNumber: string) => {
		try {
			setJoiningClubId(clubNumber);
			setError('');
			const response = await joinClub(clubNumber);
			if (response.success || response.data) {
				// Reload clubs after joining
				await loadClubs();
				setShowJoinClub(false);
				setJoinClubNumber('');
			} else {
				setError(response.message || 'Failed to join club');
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to join club');
		} finally {
			setJoiningClubId(null);
		}
	};

	const handleCreateClub = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setCreatingClub(true);

		try {
			const response = await createClub(clubForm);
			if (response.success || response.data) {
				// Reset form and reload clubs
				setClubForm({
					name: '',
					club_number: '',
					district: '',
					area: '',
					// chartered_date: '',
				});
				setShowCreateClub(false);
				await loadClubs();
			} else {
				setError(response.message || 'Failed to create club');
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to create club');
		} finally {
			setCreatingClub(false);
		}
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
							<p className="text-sm text-gray-600 mt-1">Welcome, {user?.name}</p>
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
				{/* My Clubs Section */}
				{myClubs.length > 0 && (
					<div className="mb-8">
						<h2 className="text-xl font-bold text-gray-900 mb-4">My Clubs</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
							{myClubs.map((club) => (
								<div
									key={club.id}
									onClick={() => setSelectedClub(club)}
									className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${selectedClub?.id === club.id
										? 'border-blue-600 bg-blue-50'
										: 'border-gray-200 bg-white hover:border-blue-400'
										}`}
								>
									<h3 className="font-semibold text-gray-900">{club.name}</h3>
									<p className="text-sm text-gray-600">#{club.club_number}</p>
									<p className="text-xs text-gray-500 mt-2">Area {club.area}, Division {club.division}</p>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Selected Club Actions */}
				{selectedClub && (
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

						<MeetingList clubId={selectedClub.id.toString()} />
					</>
				)}

				{/* Available Clubs to Join */}
				{availableClubs.length > myClubs.length && (
					<div className="mt-12 pt-8 border-t">
						<h2 className="text-xl font-bold text-gray-900 mb-4">Available Clubs to Join</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{availableClubs
								.filter((club) => !myClubs.some((mc) => mc.id === club.id))
								.map((club) => (
									<div key={club.id} className="p-4 rounded-lg border border-gray-200 bg-white">
										<h3 className="font-semibold text-gray-900">{club.name}</h3>
										<p className="text-sm text-gray-600">#{club.club_number}</p>
										<p className="text-xs text-gray-500 mt-2">Area {club.area}, Division {club.division}</p>
										<button
											onClick={() => handleJoinClub(club.club_number)}
											disabled={joiningClubId === club.club_number}
											className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
										>
											<UserPlus className="w-4 h-4" />
											{joiningClubId === club.club_number ? 'Joining...' : 'Join Club'}
										</button>
									</div>
								))}
						</div>
					</div>
				)}

				{/* Club Management Buttons */}
				<div className="mt-12 pt-8 border-t flex gap-4">
					<button
						onClick={() => setShowCreateClub(true)}
						className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
					>
						<Building2 className="w-5 h-5" />
						Create New Club
					</button>
					<button
						onClick={() => setShowJoinClub(true)}
						className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
					>
						<UserPlus className="w-5 h-5" />
						Join Club by Number
					</button>
				</div>

				{!selectedClub && availableClubs.length === 0 && (
					<div className="bg-white rounded-xl shadow-sm p-12 text-center">
						<Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
						<h3 className="text-xl font-semibold text-gray-900 mb-2">No Clubs Found</h3>
						<p className="text-gray-600">No clubs available yet. Check back soon!</p>
					</div>
				)}
			</div>

			{/* Create Club Modal */}
			{showCreateClub && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
						<div className="flex justify-between items-center p-6 border-b">
							<h3 className="text-xl font-bold text-gray-900">Create New Club</h3>
							<button
								onClick={() => setShowCreateClub(false)}
								className="text-gray-500 hover:text-gray-700"
							>
								<X className="w-6 h-6" />
							</button>
						</div>

						<form onSubmit={handleCreateClub} className="p-6 space-y-4">
							<div className="grid md:grid-cols-2 gap-4">
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Club Name
									</label>
									<input
										type="text"
										required
										value={clubForm.name}
										onChange={(e) => setClubForm({ ...clubForm, name: e.target.value })}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
										placeholder="Agenda Toastmasters Club"
									/>
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Club Number (Optional)
									</label>
									<input
										type="text"
										value={clubForm.club_number}
										onChange={(e) => setClubForm({ ...clubForm, club_number: e.target.value })}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
										placeholder="12345"
									/>
								</div>
							</div>

							<div className="grid md:grid-cols-3 gap-4">
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										District (Optional)
									</label>
									<input
										type="text"
										value={clubForm.district}
										onChange={(e) => setClubForm({ ...clubForm, district: e.target.value })}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
										placeholder="41"
									/>
								</div>
								{/* <div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Division (Optional)
									</label>
									<input
										type="text"
										value={clubForm.division}
										onChange={(e) => setClubForm({ ...clubForm, division: e.target.value })}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
										placeholder="C"
									/>
								</div> */}
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Area
									</label>
									<input
										type="text"
										required
										value={clubForm.area}
										onChange={(e) => setClubForm({ ...clubForm, area: e.target.value })}
										className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
										placeholder="5"
									/>
								</div>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									Chartered Date (Optional)
								</label>
								{/* Auto-set by backend */}
								{/* <input
									type="date"
									value={clubForm.chartered_date}
									onChange={(e) => setClubForm({ ...clubForm, chartered_date: e.target.value })}
									className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
								/> */}
							</div>

							{error && (
								<div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex gap-2">
									<AlertCircle className="w-5 h-5 flex-shrink-0" />
									<span>{error}</span>
								</div>
							)}

							<div className="flex gap-4 pt-4">
								<button
									type="submit"
									disabled={creatingClub}
									className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
								>
									{creatingClub ? 'Creating...' : 'Create Club'}
								</button>
								<button
									type="button"
									onClick={() => setShowCreateClub(false)}
									className="flex-1 bg-gray-200 text-gray-900 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
								>
									Cancel
								</button>
							</div>
						</form>
					</div>
				</div>
			)}

			{/* Join Club Modal */}
			{showJoinClub && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
					<div className="bg-white rounded-xl shadow-xl w-full max-w-md">
						<div className="flex justify-between items-center p-6 border-b">
							<h3 className="text-xl font-bold text-gray-900">Join Club</h3>
							<button
								onClick={() => setShowJoinClub(false)}
								className="text-gray-500 hover:text-gray-700"
							>
								<X className="w-6 h-6" />
							</button>
						</div>

						<form
							onSubmit={(e) => {
								e.preventDefault();
								handleJoinClub(joinClubNumber);
							}}
							className="p-6 space-y-4"
						>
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
								<div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex gap-2">
									<AlertCircle className="w-5 h-5 flex-shrink-0" />
									<span>{error}</span>
								</div>
							)}

							<div className="flex gap-4 pt-4">
								<button
									type="submit"
									disabled={joiningClubId !== null}
									className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
								>
									{joiningClubId !== null ? 'Joining...' : 'Join Club'}
								</button>
								<button
									type="button"
									onClick={() => setShowJoinClub(false)}
									className="flex-1 bg-gray-200 text-gray-900 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
								>
									Cancel
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</div>
	);
}
