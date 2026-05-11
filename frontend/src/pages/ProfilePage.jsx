import { useEffect, useState } from 'react';
import Navbar from '../components/common/Navbar';
import userService from '../services/userService';

export default function ProfilePage() {
  const [profile, setProfile] = useState({ name: '', email: '', role: '', bio: '', avatar: '' });
  const [stats, setStats] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [myProfile, myStats] = await Promise.all([
          userService.getMyProfile(),
          userService.getMyStats(),
        ]);
        setProfile({
          name: myProfile.name || '',
          email: myProfile.email || '',
          role: myProfile.role || '',
          bio: myProfile.bio || '',
          avatar: myProfile.avatar || '',
        });
        setStats(myStats);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load profile');
      }
    };

    loadProfile();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await userService.updateMyProfile({
        name: profile.name,
        bio: profile.bio,
        avatar: profile.avatar,
      });
      setProfile((current) => ({ ...current, ...updated }));
      setMessage('Profile updated successfully');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile');
      setMessage('');
    }
  };

  return (
    <div>
      <Navbar />

      <div className='p-6 md:p-10'>
        <div className='max-w-4xl mx-auto'>
          <h1 className='text-3xl md:text-5xl font-bold mb-10'>My Profile</h1>

          {(error || message) && (
            <div
              className={`rounded-2xl border p-4 mb-8 ${
                error
                  ? 'bg-red-500/15 border-red-500 text-red-300'
                  : 'bg-green-500/15 border-green-500 text-green-300'
              }`}
            >
              {error || message}
            </div>
          )}

          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            <div className='lg:col-span-2'>
              <form onSubmit={saveProfile} className='bg-card rounded-3xl p-8 md:p-10 border border-border mb-8'>
                <h2 className='text-2xl font-bold mb-6'>Personal Information</h2>

                <div className='space-y-6'>
                  <Field label='Full Name' value={profile.name} onChange={(value) => setProfile({ ...profile, name: value })} />
                  <Field label='Email' value={profile.email} readOnly />
                  <Field label='Role' value={profile.role} readOnly />
                  <Field label='Avatar URL' value={profile.avatar} onChange={(value) => setProfile({ ...profile, avatar: value })} />
                  <label className='block'>
                    <span className='text-gray-400 text-sm'>Bio</span>
                    <textarea
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      rows='4'
                      className='w-full bg-dark border border-border rounded-xl p-4 mt-2 outline-none focus:border-primary transition resize-none'
                    />
                  </label>

                  <button className='bg-primary px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition w-full'>
                    Save Profile
                  </button>
                </div>
              </form>
            </div>

            <div>
              <div className='bg-card rounded-3xl p-8 md:p-10 border border-border'>
                <h2 className='text-2xl font-bold mb-6'>Account Stats</h2>

                <div className='space-y-4'>
                  <Stat label='Courses' value={stats.totalCoursesEnrolled || 0} />
                  <Stat label='Certificates' value={stats.totalCertificates || 0} />
                  <Stat label='Quizzes Passed' value={stats.quizzesPassed || 0} />
                  <Stat label='Average Score' value={`${stats.averageQuizScore || 0}%`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, readOnly = false }) {
  return (
    <label className='block'>
      <span className='text-gray-400 text-sm'>{label}</span>
      <input
        type='text'
        value={value}
        readOnly={readOnly}
        onChange={(e) => onChange?.(e.target.value)}
        className='w-full bg-dark border border-border rounded-xl p-4 mt-2 outline-none focus:border-primary transition'
      />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div className='bg-dark p-5 rounded-2xl border border-border/50'>
      <p className='text-gray-400 text-sm'>{label}</p>
      <p className='text-3xl font-bold text-primary mt-2'>{value}</p>
    </div>
  );
}
