import { createContext, useContext, useEffect, useState } from 'react';
import { registerUser, loginUser } from '../lib/api';
interface User {
	id: number;
	name: string;
	email: string;
	phone?: string;
	introduction?: string;
	created_at?: string;
	updated_at?: string;
}
interface AuthContextType {
	user: User | null;
	loading: boolean;
	signUp: (email: string, password: string, name: string) => Promise<void>;
	signIn: (email: string, password: string) => Promise<void>;
	signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		const storedUser = localStorage.getItem('user');
		if (storedUser) {
			try {
				setUser(JSON.parse(storedUser));
			} catch {
				localStorage.removeItem('user');
				localStorage.removeItem('token');
			}
		}
		setLoading(false);
	}, []);

	const signUp = async (email: string, password: string, name: string) => {
		const response = await registerUser(name, email, password);
		if (response.data && response.data.token) {
			const userData = {
				id: response.data.id,
				name: response.data.name,
				email: response.data.email,
				phone: response.data.phone,
				introduction: response.data.introduction,
				created_at: response.data.created_at,
				updated_at: response.data.updated_at,
			};
			localStorage.setItem('token', response.data.token);
			localStorage.setItem('user', JSON.stringify(userData));
			setUser(userData);
		}
	};
	const signIn = async (email: string, password: string) => {
		const response = await loginUser(email, password);
		if (response.data && response.data.token) {
			const userData = {
				id: response.data.id,
				name: response.data.name,
				email: response.data.email,
				phone: response.data.phone,
				introduction: response.data.introduction,
				created_at: response.data.created_at,
				updated_at: response.data.updated_at,
			};
			localStorage.setItem('token', response.data.token);
			localStorage.setItem('user', JSON.stringify(userData));
			setUser(userData);
		}
	};
	const signOut = async () => {
		localStorage.removeItem('token');
		setUser(null);
	};
	return (
		<AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
			{children}
		</AuthContext.Provider>
	);
}
export function useAuth() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error('useAuth must be used within an AuthProvider');
	}
	return context;
}
