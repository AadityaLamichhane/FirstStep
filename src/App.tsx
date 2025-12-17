import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { getClubs } from '../src/lib/api'
import { ClubSetup } from './components/ClubSetup';

function AppContent() {
	const { user, loading } = useAuth();
	const [hasClub, setHasClub] = useState<boolean | null>(null);
	const [checkingClub, setCheckingClub] = useState(true);

	useEffect(() => {
		if (user) {
			checkUserClub();
		} else {
			setCheckingClub(false);
		}
	}, [user]);

	const checkUserClub = async () => {
		try {
			const response = await getClubs();
			const clubs = response.data?.clubs || response.data?.items || [];
			setHasClub(clubs && clubs.length > 0);
		} finally {
			setCheckingClub(false);
		}
	};

	if (loading || checkingClub) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
				<div className="text-gray-600">Loading...</div>
			</div>
		);
	}

	if (!user) {
		return <Auth />;
	}

	if (!hasClub) {
		return <ClubSetup onComplete={() => setHasClub(true)} />;
	}

	return <Dashboard />;
}

function App() {
	return (
		<AuthProvider>
			<AppContent />
		</AuthProvider>
	);
}

export default App;
