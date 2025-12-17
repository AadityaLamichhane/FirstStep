
# Patch 1: Migrate to REST API for Authentication

This patch documents the changes made to migrate the application from Supabase to a REST API for authentication.

## `src/lib/api.ts` (new file)

```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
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

export const registerUser = async (name, email, password) => {
  const response = await api.post('/users', { name, email, password });
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post('/users/login', { email, password });
  console.log(responce.data.data);
  if (response.data.data.token) {
    localStorage.setItem('token', response.data.data);
  }
  return response.data;
};

export const getUser = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

export const updateUser = async (userId, updates) => {
  const response = await api.patch(`/users/${userId}`, updates);
  return response.data;
};

export const changePin = async (userId, oldPin, newPin) => {
  const response = await api.patch(`/users/${userId}/pin`, { oldPin, newPin });
  return response.data;
};
```

## `src/contexts/AuthContext.tsx`

```diff
--- a/src/contexts/AuthContext.tsx
+++ b/src/contexts/AuthContext.tsx
@@ -1,10 +1,16 @@
 import { createContext, useContext, useEffect, useState } from 'react';
-import { User } from '@supabase/supabase-js';
-import { supabase } from '../lib/supabase';
+import { registerUser, loginUser, getUser } from '../lib/api';
+
+interface User {
+  id: string;
+  name: string;
+  email: string;
+}
 
 interface AuthContextType {
   user: User | null;
   loading: boolean;
   signUp: (email: string, password: string, name: string) => Promise<void>;
   signIn: (email: string, password: string) => Promise<void>;
   signOut: () => Promise<void>;
@@ -17,58 +23,43 @@
   const [loading, setLoading] = useState(true);
 
   useEffect(() => {
-    supabase.auth.getSession().then(({ data: { session } }) => {
-      setUser(session?.user ?? null);
-      setLoading(false);
-    });
-
-    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
-      (async () => {
-        setUser(session?.user ?? null);
-      })();
-    });
-
-    return () => subscription.unsubscribe();
+    const token = localStorage.getItem('token');
+    if (token) {
+      const userId = JSON.parse(atob(token.split('.')[1])).sub;
+      getUser(userId).then((data) => {
+        setUser(data.data.user);
+        setLoading(false);
+      });
+    } else {
+      setLoading(false);
+    }
   }, []);
 
   const signUp = async (email: string, password: string, name: string) => {
-    const { data, error } = await supabase.auth.signUp({
-      email,
-      password,
-    });
-
-    if (error) throw error;
-
-    if (data.user) {
-      const { error: profileError } = await supabase
-        .from('profiles')
-        .insert({
-          id: data.user.id,
-          name,
-          email,
-        });
-
-      if (profileError) throw profileError;
+    const { data } = await registerUser(name, email, password);
+    if (data.token) {
+      localStorage.setItem('token', data.token);
+      const userId = JSON.parse(atob(data.token.split('.')[1])).sub;
+      const userData = await getUser(userId);
+      setUser(userData.data.user);
     }
   };
 
   const signIn = async (email: string, password: string) => {
-    const { error } = await supabase.auth.signInWithPassword({
-      email,
-      password,
-    });
-
-    if (error) throw error;
+    const { data } = await loginUser(email, password);
+    if (data.token) {
+      localStorage.setItem('token', data.token);
+      const userId = JSON.parse(atob(data.token.split('.')[1])).sub;
+      const userData = await getUser(userId);
+      setUser(userData.data.user);
+    }
   };
 
   const signOut = async () => {
-    const { error } = await supabase.auth.signOut();
-    if (error) throw error;
+    localStorage.removeItem('token');
+    setUser(null);
   };
 
   return (
     <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>

```

## `src/lib/supabase.ts`

```diff
--- a/src/lib/supabase.ts
+++ b/src/lib/supabase.ts
-import { createClient } from '@supabase/supabase-js';
-
-const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
-const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
-
-if (!supabaseUrl || !supabaseAnonKey) {
-  throw new Error('Missing Supabase environment variables');
-}
-
-export const supabase = createClient(supabaseUrl, supabaseAnonKey);
-
-export type Database = {
-  public: {
-    Tables: {
-      profiles: {
-        Row: {
-          id: string;
-          name: string;
-          email: string;
-          phone: string | null;
-          created_at: string;
-          updated_at: string;
-        };
-        Insert: {
-          id: string;
-          name: string;
-          email: string;
-          phone?: string | null;
-          created_at?: string;
-          updated_at?: string;
-        };
-        Update: {
-          id?: string;
-          name?: string;
-          email?: string;
-          phone?: string | null;
-          updated_at?: string;
-        };
-      };
-      clubs: {
-        Row: {
-          id: string;
-          club_number: string;
-          name: string;
-          district: string;
-          division: string;
-          area: string;
-          chartered_date: string | null;
-          created_by: string | null;
-          created_at: string;
-        };
-        Insert: {
-          id?: string;
-          club_number: string;
-          name: string;
-          district: string;
-          division: string;
-          area: string;
-          chartered_date?: string | null;
-          created_by?: string | null;
-          created_at?: string;
-        };
-        Update: {
-          club_number?: string;
-          name?: string;
-          district?: string;
-          division?: string;
-          area?: string;
-          chartered_date?: string | null;
-        };
-      };
-      club_members: {
-        Row: {
-          id: string;
-          club_id: string;
-          user_id: string | null;
-          name: string;
-          email: string | null;
-          phone: string | null;
-          introduction: string | null;
-          is_guest: boolean;
-          joined_at: string;
-        };
-        Insert: {
-          id?: string;
-          club_id: string;
-          user_id?: string | null;
-          name: string;
-          email?: string | null;
-          phone?: string | null;
-          introduction?: string | null;
-          is_guest?: boolean;
-          joined_at?: string;
-        };
-        Update: {
-          name?: string;
-          email?: string | null;
-          phone?: string | null;
-          introduction?: string | null;
-        };
-      };
-      meetings: {
-        Row: {
-          id: string;
-          club_id: string;
-          meeting_number: number;
-          theme: string;
-          meeting_date: string;
-          start_time: string;
-          tmod_id: string | null;
-          status: string;
-          created_by: string;
-          created_at: string;
-        };
-        Insert: {
-          id?: string;
-          club_id: string;
-          meeting_number: number;
-          theme: string;
-          meeting_date: string;
-          start_time: string;
-          tmod_id?: string | null;
-          status?: string;
-          created_by: string;
-          created_at?: string;
-        };
-        Update: {
-          meeting_number?: number;
-          theme?: string;
-          meeting_date?: string;
-          start_time?: string;
-          tmod_id?: string | null;
-          status?: string;
-        };
-      };
-      agenda_items: {
-        Row: {
-          id: string;
-          meeting_id: string;
-          sequence: number;
-          role: string;
-          assigned_to: string | null;
-          allocated_time: number;
-          actual_time: number | null;
-          notes: string | null;
-        };
-        Insert: {
-          id?: string;
-          meeting_id: string;
-          sequence: number;
-          role: string;
-          assigned_to?: string | null;
-          allocated_time: number;
-          actual_time?: number | null;
-          notes?: string | null;
-        };
-        Update: {
-          sequence?: number;
-          role?: string;
-          assigned_to?: string | null;
-          allocated_time?: number;
-          actual_time?: number | null;
-          notes?: string | null;
-        };
-      };
-    };
-  };
-};
+export {};
```
