/*
  # Toastmasters Agenda Builder Schema

  ## Overview
  This migration creates the complete database schema for a Toastmasters meeting management application.

  ## New Tables

  ### 1. profiles
  - `id` (uuid, primary key) - References auth.users
  - `name` (text) - User's full name
  - `email` (text) - User's email address
  - `phone` (text, optional) - User's phone number
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. clubs
  - `id` (uuid, primary key) - Unique club identifier
  - `club_number` (text, unique) - Official club number (acts as lookup key)
  - `name` (text) - Club name
  - `district` (text) - District identifier
  - `division` (text) - Division identifier
  - `area` (text) - Area identifier
  - `chartered_date` (date, optional) - Date club was chartered
  - `created_by` (uuid) - User who created the club
  - `created_at` (timestamptz) - Club creation timestamp

  ### 3. club_members
  - `id` (uuid, primary key) - Unique membership record
  - `club_id` (uuid) - Reference to clubs table
  - `user_id` (uuid, optional) - Reference to profiles (null for guests/external members)
  - `name` (text) - Member name (for guests/external members)
  - `email` (text, optional) - Member email
  - `phone` (text, optional) - Member phone
  - `introduction` (text, optional) - Member bio/introduction
  - `is_guest` (boolean) - Whether this is a guest or regular member
  - `joined_at` (timestamptz) - When member joined the club

  ### 4. meetings
  - `id` (uuid, primary key) - Unique meeting identifier
  - `club_id` (uuid) - Reference to clubs table
  - `meeting_number` (integer) - Sequential meeting number
  - `theme` (text) - Meeting theme
  - `meeting_date` (date) - Date of meeting
  - `start_time` (time) - Meeting start time
  - `tmod_id` (uuid, optional) - Toastmaster of the Day (references club_members)
  - `status` (text) - Meeting status (draft, published, completed)
  - `created_by` (uuid) - User who created the meeting
  - `created_at` (timestamptz) - Meeting creation timestamp

  ### 5. agenda_items
  - `id` (uuid, primary key) - Unique agenda item identifier
  - `meeting_id` (uuid) - Reference to meetings table
  - `sequence` (integer) - Order of agenda item
  - `role` (text) - Role description (e.g., "Sergeant at Arms")
  - `assigned_to` (uuid, optional) - Reference to club_members
  - `allocated_time` (integer) - Time allocated in minutes
  - `actual_time` (integer, optional) - Actual time taken in minutes
  - `notes` (text, optional) - Additional notes for the agenda item

  ## Security
  - RLS enabled on all tables
  - Users can read their own profile
  - Users can update their own profile
  - Club members can view club information
  - Club creators and members can manage meetings and agendas
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create clubs table
CREATE TABLE IF NOT EXISTS clubs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_number text UNIQUE NOT NULL,
  name text NOT NULL,
  district text NOT NULL,
  division text NOT NULL,
  area text NOT NULL,
  chartered_date date,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create club_members table (includes both registered users and guests)
CREATE TABLE IF NOT EXISTS club_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id uuid REFERENCES clubs(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  introduction text,
  is_guest boolean DEFAULT false,
  joined_at timestamptz DEFAULT now()
);

-- Create meetings table
CREATE TABLE IF NOT EXISTS meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id uuid REFERENCES clubs(id) ON DELETE CASCADE NOT NULL,
  meeting_number integer NOT NULL,
  theme text NOT NULL,
  meeting_date date NOT NULL,
  start_time time NOT NULL,
  tmod_id uuid REFERENCES club_members(id) ON DELETE SET NULL,
  status text DEFAULT 'draft',
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create agenda_items table
CREATE TABLE IF NOT EXISTS agenda_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid REFERENCES meetings(id) ON DELETE CASCADE NOT NULL,
  sequence integer NOT NULL,
  role text NOT NULL,
  assigned_to uuid REFERENCES club_members(id) ON DELETE SET NULL,
  allocated_time integer NOT NULL,
  actual_time integer,
  notes text
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_club_members_club_id ON club_members(club_id);
CREATE INDEX IF NOT EXISTS idx_club_members_user_id ON club_members(user_id);
CREATE INDEX IF NOT EXISTS idx_meetings_club_id ON meetings(club_id);
CREATE INDEX IF NOT EXISTS idx_agenda_items_meeting_id ON agenda_items(meeting_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE club_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE agenda_items ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Clubs policies
CREATE POLICY "Anyone can view clubs"
  ON clubs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create clubs"
  ON clubs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Club creators can update their clubs"
  ON clubs FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Club members policies
CREATE POLICY "Club members can view members in their clubs"
  ON club_members FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = club_members.club_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Club members can add members to their clubs"
  ON club_members FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = club_members.club_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Club members can update members in their clubs"
  ON club_members FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = club_members.club_id
      AND cm.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = club_members.club_id
      AND cm.user_id = auth.uid()
    )
  );

-- Meetings policies
CREATE POLICY "Club members can view meetings in their clubs"
  ON meetings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = meetings.club_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Club members can create meetings in their clubs"
  ON meetings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM club_members cm
      WHERE cm.club_id = meetings.club_id
      AND cm.user_id = auth.uid()
    )
    AND auth.uid() = created_by
  );

CREATE POLICY "Meeting creators can update their meetings"
  ON meetings FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Meeting creators can delete their meetings"
  ON meetings FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- Agenda items policies
CREATE POLICY "Club members can view agenda items for their club meetings"
  ON agenda_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings m
      JOIN club_members cm ON cm.club_id = m.club_id
      WHERE m.id = agenda_items.meeting_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Meeting creators can manage agenda items"
  ON agenda_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings m
      WHERE m.id = agenda_items.meeting_id
      AND m.created_by = auth.uid()
    )
  );

CREATE POLICY "Meeting creators can update agenda items"
  ON agenda_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings m
      WHERE m.id = agenda_items.meeting_id
      AND m.created_by = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM meetings m
      WHERE m.id = agenda_items.meeting_id
      AND m.created_by = auth.uid()
    )
  );

CREATE POLICY "Meeting creators can delete agenda items"
  ON agenda_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM meetings m
      WHERE m.id = agenda_items.meeting_id
      AND m.created_by = auth.uid()
    )
  );