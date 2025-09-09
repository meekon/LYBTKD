import React, { useState, useCallback } from 'react';
import useLocalStorage from './hooks/useLocalStorage.ts';
import type { Student, AttendanceRecords } from './types.ts';
import AddStudentModal from './components/AddStudentModal.tsx';
import StudentList from './components/StudentList.tsx';
import AttendanceTaker from './components/AttendanceTaker.tsx';
import AttendanceHistory from './components/AttendanceHistory.tsx';
import { PlusIcon, CalendarIcon, ClockIcon } from './components/icons.tsx';
import Banner from './components/Banner.tsx';

type ViewMode = 'list' | 'take' | 'history';

// Helper to convert DD/MM/YYYY or D/M/YYYY to YYYY-MM-DD ISO format
const parseDobToISO = (dobString: string): string => {
    const parts = dobString.split('/');
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    return `${year}-${month}-${day}`;
};

const studentData = [
    { name: 'John Marshall', rank: '2nd Gup Red Belt', dob: '5/12/1973' },
    { name: 'Tabitha Marsden', rank: '4th Gup Blue Belt', dob: '5/03/2011' },
    { name: 'Melanie Pownall', rank: '4th Gup Blue Belt', dob: '28/11/2008' },
    { name: 'Jonah Marsden', rank: '5th Gup Blue Stripe', dob: '24/12/2012' },
    { name: 'Larson Kadesi', rank: '6th Gup Green Belt', dob: '7/11/2014' },
    { name: 'Alistair Gibbons', rank: '7th Gup Green Stripe', dob: '9/06/1978' },
    { name: 'Liorah Atkinson', rank: '8th Gup Yellow Belt', dob: '15/01/1978' },
    { name: 'Nina Revell', rank: '6th Gup Green Belt', dob: '25/02/2014' },
    { name: 'Jojo Whitaker', rank: '7th Gup Green Stripe', dob: '18/01/2014' },
    { name: 'Harper Kana', rank: '7th Gup Green Stripe', dob: '19/06/2013' },
    { name: 'Hunter Aitchison', rank: '8th Gup Yellow Belt', dob: '6/06/2013' },
    { name: 'Hayden Kana', rank: '9th Gup Yellow Stripe', dob: '10/12/1973' },
    { name: 'Mohammed Jalaluddean', rank: '10th Gup White Belt', dob: '12/02/2012' },
    { name: 'Trystan Broadbent', rank: '9th Gup Red Belt', dob: '3/12/2014' },
    { name: 'Cohen Collins', rank: '9th Gup Blue Belt', dob: '23/10/2014' },
    { name: 'Jacob Williams', rank: '9th Gup Yellow Belt', dob: '23/06/2016' },
    { name: 'Arthur Burtnick Bray', rank: '10th Gup Blue Belt', dob: '26/06/2015' },
    { name: 'Luka Milošević', rank: '10th Gup Green Belt', dob: '14/08/2015' },
    { name: 'Antika Taylor', rank: '10th Gup Yellow Belt', dob: '19/10/2016' },
    { name: 'Hattie Fullerton-Smith', rank: '10th Gup White Belt', dob: '6/12/2016' },
    { name: 'Petra Milošević', rank: '10th Gup White Belt', dob: '4/04/2018' },
    { name: 'Aidan Fairfax', rank: '10th Gup White Belt', dob: '19/04/2015' },
    { name: 'Jed Glasson', rank: '10th Gup White Belt', dob: '19/02/2018' },
    { name: 'Lola Potter', rank: '1st Dan Black Belt', dob: '13/05/2005' },
];

const initialStudents: Student[] = studentData.map(s => ({
    name: s.name,
    rank: s.rank,
    id: crypto.randomUUID(),
    dob: parseDobToISO(s.dob),
})).sort((a,b) => a.name.localeCompare(b.name));

// Sample data: All dates are now Tuesdays or Thursdays for 2025
const detailedAttendanceData = {
    'Antika Taylor': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20], 'Apr': [1, 3, 8, 10, 15], 'May': [1, 6, 8, 13], 'June': [3, 5, 10, 12, 17, 19, 24, 26], 'July': [1, 3, 8, 10, 15, 17, 22, 24], 'Aug': [5, 7, 12] },
    'Hattie Fullerton-Smith': { 'May': [1, 6, 8, 13, 15], 'June': [3, 5, 10], 'July': [1, 3, 8, 10, 15, 17, 22], 'Aug': [5, 7] },
    'Luka Milošević': { 'Feb': [4, 6, 11], 'Mar': [4, 6, 11, 13, 18, 20, 25], 'Apr': [1, 3, 8, 10, 15, 17], 'May': [1, 6, 8, 13, 15], 'June': [3, 5, 10, 12, 17, 19], 'July': [1, 3, 8, 10, 15, 17, 22, 24], 'Aug': [5, 7, 12] },
    'Jacob Williams': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20, 25], 'Apr': [1, 3, 8, 10, 15], 'May': [1, 6, 8, 13, 15, 20, 22, 27], 'June': [3, 5, 10, 12, 17, 19, 24, 26], 'July': [1, 3, 8, 10, 15, 17], 'Aug': [5, 7, 12] },
    'Petra Milošević': { 'May': [1, 6, 8, 13, 15, 20], 'June': [3, 5, 10, 12, 17], 'July': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'Aug': [5, 7, 12] },
    'Cohen Collins': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20], 'Apr': [1, 3, 8], 'May': [1, 6, 8, 13, 15, 20, 22, 27], 'June': [3, 5, 10, 12, 17, 19], 'July': [1, 3, 8, 10, 15, 17, 22, 24], 'Aug': [5, 7] },
    'Harper Kana': { 'Feb': [4, 6, 11, 13, 18], 'Mar': [4, 6, 11, 13, 18, 20, 25], 'Apr': [1, 3, 8, 10, 15], 'May': [1, 6, 8, 13], 'June': [3, 5, 10, 12, 17], 'July': [1, 3], 'Aug': [5, 7] },
    'Hunter Aitchison': { 'Feb': [4, 6, 11, 13, 18], 'Mar': [4, 6, 11, 13, 18, 20], 'Apr': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'May': [1, 6, 8, 13, 15, 20, 22, 27], 'June': [3, 5, 10, 12, 17, 19], 'July': [1, 3, 8, 10], 'Aug': [5, 7, 12] },
    'Trystan Broadbent': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18], 'Apr': [1], 'May': [1, 6, 8, 13, 15, 20], 'June': [3, 5, 10, 12, 17], 'July': [1, 3, 8, 10, 15, 17, 22, 24], 'Aug': [5, 7, 12] },
    'Jojo Whitaker': { 'Feb': [4, 6, 11], 'Mar': [4, 6, 11, 13, 18], 'Apr': [1, 3, 8, 10, 15, 17, 22], 'May': [1, 6, 8, 13, 15], 'June': [3, 5, 10, 12, 17, 19, 24, 26], 'July': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'Aug': [5, 7, 12] },
    'Nina Revell': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20], 'Apr': [1, 3, 8, 10, 15, 17, 22, 24], 'May': [1, 6, 8, 13, 15, 20, 22], 'June': [3, 5, 10, 12, 17, 19, 24, 26], 'July': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'Aug': [5, 7, 12] },
    'Larson Kadesi': { 'Feb': [4, 6, 11, 13, 18], 'Mar': [4, 6, 11, 13, 18], 'Apr': [1, 3, 8, 10, 15, 17], 'May': [1, 6, 8, 13, 15], 'June': [3, 5, 10, 12], 'July': [1, 3, 8, 10], 'Aug': [5, 7] },
    'Jonah Marsden': { 'Feb': [4, 6, 11], 'Mar': [4, 6], 'Apr': [1, 3, 8, 10], 'May': [1, 6, 8, 13, 15, 20], 'June': [3, 5, 10, 12], 'July': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'Aug': [5, 7, 12] },
    'Hayden Kana': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20, 25], 'Apr': [1, 3, 8, 10, 15, 17, 22, 24], 'May': [1, 6, 8, 13, 15, 20, 22, 27], 'June': [3, 5, 10, 12, 17, 19], 'July': [1], 'Aug': [5, 7] },
    'Liorah Atkinson': { 'Feb': [4, 6], 'Mar': [4], 'Apr': [1, 3, 8], 'July': [1] },
    'Alistair Gibbons': { 'Feb': [4, 6, 11], 'Mar': [4, 6, 11, 13], 'Apr': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'May': [1, 6], 'June': [3, 5, 10, 12, 17], 'July': [1, 3, 8, 10, 15, 17, 22, 24, 29], 'Aug': [5, 7, 12] },
    'Melanie Pownall': { 'Feb': [4, 6, 11, 13], 'Mar': [4, 6, 11, 13, 18, 20, 25], 'Apr': [1, 3, 8, 10, 15, 17, 22], 'May': [1, 6, 8], 'June': [3, 5, 10, 12, 17, 19, 24], 'July': [1, 3, 8, 10], 'Aug': [5, 7] },
    'Tabitha Marsden': { 'Feb': [4, 6, 11], 'Mar': [4, 6], 'Apr': [1, 3, 8, 10, 15, 17, 22], 'May': [1, 6, 8, 13, 15, 20], 'June': [3, 5, 10, 12, 17], 'July': [1, 3, 8, 10, 15, 17, 22], 'Aug': [5, 7, 12] },
    'John Marshall': { 'Feb': [4], 'Mar': [4, 6, 11], 'Apr': [1], 'May': [1, 6], 'June': [3, 5, 10], 'July': [1, 3, 8], 'Aug': [5, 7] },
    'Lola Potter': { 'Feb': [4], 'Mar': [4, 6, 11, 13], 'Apr': [1, 3, 8], 'May': [1, 6, 8], 'June': [3, 5, 10, 12] },
    'Mohammed Jalaluddean': { 'May': [1, 6], 'June': [3, 5], 'July': [1, 3], 'Aug': [5] }
};

const generateDetailedAttendance = (students: Student[], detailedData: typeof detailedAttendanceData): AttendanceRecords => {
    const records: AttendanceRecords = {};
    const studentsByName = new Map(students.map(s => [s.name, s.id]));
    const monthMap: Record<string, number> = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };
    const currentYear = 2025; // Assuming current year for attendance dates

    Object.entries(detailedData).forEach(([studentName, months]) => {
        const studentId = studentsByName.get(studentName);
        if (!studentId) {
            console.warn(`Could not find student ID for: ${studentName}`);
            return;
        }

        Object.entries(months as Record<string, number[]>).forEach(([monthName, days]) => {
            const monthKey = monthName.substring(0, 3);
            const monthIndex = monthMap[monthKey];
            if (monthIndex === undefined) {
                console.warn(`Unknown month: ${monthName}`);
                return;
            }

            days.forEach(day => {
                // Using UTC to avoid timezone shifts when creating the date
                const date = new Date(Date.UTC(currentYear, monthIndex, day));
                const dateString = date.toISOString().split('T')[0];

                if (!records[dateString]) {
                    records[dateString] = [];
                }
                if (!records[dateString].includes(studentId)) {
                    records[dateString].push(studentId);
                }
            });
        });
    });

    return records;
};

const getInitialAttendance = (): AttendanceRecords => {
    try {
        const item = window.localStorage.getItem('tkd-attendance');
        if (item && Object.keys(JSON.parse(item)).length > 0) {
            return JSON.parse(item);
        }
        return generateDetailedAttendance(initialStudents, detailedAttendanceData);
    } catch (error) {
        console.error("Could not initialize attendance", error);
        return {};
    }
};


const App: React.FC = () => {
    const [students, setStudents] = useLocalStorage<Student[]>('tkd-students', initialStudents);
    const [attendance, setAttendance] = useLocalStorage<AttendanceRecords>('tkd-attendance', getInitialAttendance());
    
    const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<ViewMode>('list');

    const handleAddStudent = useCallback((name: string, rank: string, dob: string) => {
        const newStudent: Student = {
            id: crypto.randomUUID(),
            name,
            rank,
            dob,
        };
        setStudents(prev => [...prev, newStudent].sort((a,b) => a.name.localeCompare(b.name)));
    }, [setStudents]);
    
    const handleDeleteStudent = useCallback((studentId: string) => {
        if (window.confirm("Are you sure you want to delete this student? This will remove all their attendance records.")) {
            setStudents(prev => prev.filter(s => s.id !== studentId));
            // Also remove from attendance records
            const newAttendance = { ...attendance };
            Object.keys(newAttendance).forEach(date => {
                newAttendance[date] = newAttendance[date].filter(id => id !== studentId);
            });
            setAttendance(newAttendance);
        }
    }, [setStudents, setAttendance, attendance]);

    const handleSaveAttendance = useCallback((date: string, presentStudentIds: string[]) => {
        setAttendance(prev => ({
            ...prev,
            [date]: presentStudentIds
        }));
        setViewMode('list');
    }, [setAttendance]);
    
    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            <header className="bg-white shadow-md">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex flex-wrap sm:flex-nowrap justify-center sm:justify-between items-center gap-4">
                        <Banner />
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setIsAddStudentModalOpen(true)}
                                className="flex items-center space-x-2 px-4 py-2 bg-brand-blue hover:bg-sky-400 text-white font-semibold rounded-lg shadow-md transition-transform transform hover:scale-105"
                                aria-label="Add new student"
                            >
                                <PlusIcon className="h-5 w-5" />
                                <span>Add Student</span>
                            </button>
                            <button
                                onClick={() => setViewMode('take')}
                                className="flex items-center space-x-2 px-4 py-2 bg-brand-dark hover:bg-gray-700 text-white font-semibold rounded-lg shadow-md transition-transform transform hover:scale-105"
                                aria-label="Take today's attendance"
                            >
                                <CalendarIcon className="h-5 w-5" />
                                <span>Take Attendance</span>
                            </button>
                             <button
                                onClick={() => setViewMode('history')}
                                className="flex items-center space-x-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg shadow-md transition-transform transform hover:scale-105"
                                aria-label="View attendance history"
                            >
                                <ClockIcon className="h-5 w-5" />
                                <span>View History</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {viewMode === 'take' && (
                    <AttendanceTaker 
                        students={students}
                        attendanceRecords={attendance}
                        onSave={handleSaveAttendance}
                        onCancel={() => setViewMode('list')}
                    />
                )}
                {viewMode === 'history' && (
                    <AttendanceHistory
                        students={students}
                        attendanceRecords={attendance}
                        onClose={() => setViewMode('list')}
                    />
                )}
                {viewMode === 'list' && (
                    <StudentList 
                        students={students} 
                        attendanceRecords={attendance}
                        onDeleteStudent={handleDeleteStudent}
                    />
                )}
            </main>
            
            <AddStudentModal
                isOpen={isAddStudentModalOpen}
                onClose={() => setIsAddStudentModalOpen(false)}
                onAddStudent={handleAddStudent}
            />
        </div>
    );
};

export default App;