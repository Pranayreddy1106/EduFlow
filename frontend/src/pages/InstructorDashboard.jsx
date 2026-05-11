import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/common/Navbar';
import courseService from '../services/courseService';
import lectureService from '../services/lectureService';
import quizService from '../services/quizService';
import { getEmbedUrl } from '../utils/video';

const emptyCourse = {
  title: '',
  description: '',
  category: '',
  thumbnail: '',
  price: '',
};

const emptyLecture = {
  title: '',
  videoUrl: '',
  description: '',
  isPreview: false,
};

const newQuestion = () => ({
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
});

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [lectureForm, setLectureForm] = useState(emptyLecture);
  const [questions, setQuestions] = useState([newQuestion()]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const selectedCourse = useMemo(
    () => courses.find((course) => course._id === selectedCourseId),
    [courses, selectedCourseId]
  );

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const myCourses = await courseService.getMyCourses();
      setCourses(myCourses);
      setSelectedCourseId((current) => current || myCourses[0]?._id || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load instructor courses');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text) => {
    setMessage(text);
    setError('');
  };

  const showError = (err, fallback) => {
    setError(err.response?.data?.message || fallback);
    setMessage('');
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const course = await courseService.createCourse({
        ...courseForm,
        price: Number(courseForm.price || 0),
      });
      setCourses((items) => [course, ...items]);
      setSelectedCourseId(course._id);
      setCourseForm(emptyCourse);
      showMessage('Course created successfully');
    } catch (err) {
      showError(err, 'Unable to create course');
    }
  };

  const handleAddLecture = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;

    try {
      const lecture = await lectureService.addLecture(selectedCourseId, {
        ...lectureForm,
        resources: [],
      });

      setCourses((items) =>
        items.map((course) =>
          course._id === selectedCourseId
            ? { ...course, lectures: [...(course.lectures || []), lecture] }
            : course
        )
      );
      setLectureForm(emptyLecture);
      showMessage('Lecture added successfully');
    } catch (err) {
      showError(err, 'Unable to add lecture');
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;

    try {
      await quizService.createQuiz(selectedCourseId, questions);
      setQuestions([newQuestion()]);
      showMessage('Quiz published successfully');
    } catch (err) {
      showError(err, 'Unable to publish quiz');
    }
  };

  const updateQuestion = (index, field, value) => {
    setQuestions((items) =>
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setQuestions((items) =>
      items.map((item, itemIndex) =>
        itemIndex === questionIndex
          ? {
              ...item,
              options: item.options.map((option, index) =>
                index === optionIndex ? value : option
              ),
            }
          : item
      )
    );
  };

  const removeQuestion = (index) => {
    setQuestions((items) =>
      items.length === 1 ? items : items.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const previewUrl = getEmbedUrl(lectureForm.videoUrl);

  return (
    <div>
      <Navbar />

      <div className='p-6 md:p-10 space-y-8'>
        <div className='flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5'>
          <div>
            <h1 className='text-3xl md:text-5xl font-bold'>Instructor Workspace</h1>
            <p className='text-gray-400 mt-3'>
              Create courses, add video lectures, and publish course quizzes.
            </p>
          </div>
          <div className='grid grid-cols-3 gap-3 min-w-full lg:min-w-[420px]'>
            <Stat label='Courses' value={courses.length} />
            <Stat
              label='Lectures'
              value={courses.reduce((sum, course) => sum + (course.lectures?.length || 0), 0)}
            />
            <Stat
              label='Students'
              value={courses.reduce((sum, course) => sum + (course.students?.length || 0), 0)}
            />
          </div>
        </div>

        {(message || error) && (
          <div
            className={`rounded-2xl border p-4 ${
              error
                ? 'bg-red-500/15 border-red-500 text-red-300'
                : 'bg-green-500/15 border-green-500 text-green-300'
            }`}
          >
            {error || message}
          </div>
        )}

        <div className='grid grid-cols-12 gap-8'>
          <section className='col-span-12 xl:col-span-4 bg-card rounded-3xl p-6 border border-border'>
            <h2 className='text-2xl font-bold mb-5'>Create Course</h2>
            <form onSubmit={handleCreateCourse} className='space-y-4'>
              <Input label='Title' value={courseForm.title} onChange={(value) => setCourseForm({ ...courseForm, title: value })} required />
              <Textarea label='Description' value={courseForm.description} onChange={(value) => setCourseForm({ ...courseForm, description: value })} />
              <Input label='Category' value={courseForm.category} onChange={(value) => setCourseForm({ ...courseForm, category: value })} placeholder='Web Development' />
              <Input label='Thumbnail URL' value={courseForm.thumbnail} onChange={(value) => setCourseForm({ ...courseForm, thumbnail: value })} />
              <Input label='Price' type='number' min='0' value={courseForm.price} onChange={(value) => setCourseForm({ ...courseForm, price: value })} required />
              <button className='bg-primary w-full py-3 rounded-xl font-semibold hover:bg-purple-700 transition'>
                Create Course
              </button>
            </form>
          </section>

          <section className='col-span-12 xl:col-span-8 bg-card rounded-3xl p-6 border border-border'>
            <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6'>
              <h2 className='text-2xl font-bold'>Manage Content</h2>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className='bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
                disabled={loading || courses.length === 0}
              >
                <option value=''>Select a course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            {!selectedCourse ? (
              <div className='bg-dark rounded-2xl border border-border p-8 text-gray-400'>
                Create a course to start adding lectures and quizzes.
              </div>
            ) : (
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div className='space-y-6'>
                  <div className='bg-dark rounded-2xl border border-border p-5'>
                    <h3 className='text-xl font-bold'>{selectedCourse.title}</h3>
                    <p className='text-gray-400 mt-2'>{selectedCourse.description || 'No description yet.'}</p>
                  </div>

                  <form onSubmit={handleAddLecture} className='bg-dark rounded-2xl border border-border p-5 space-y-4'>
                    <h3 className='text-xl font-bold'>Add Video Lecture</h3>
                    <Input label='Lecture title' value={lectureForm.title} onChange={(value) => setLectureForm({ ...lectureForm, title: value })} required />
                    <Input label='Video link' value={lectureForm.videoUrl} onChange={(value) => setLectureForm({ ...lectureForm, videoUrl: value })} placeholder='https://youtu.be/...' required />
                    <Textarea label='Description' value={lectureForm.description} onChange={(value) => setLectureForm({ ...lectureForm, description: value })} />
                    <label className='flex items-center gap-3 text-sm text-gray-300'>
                      <input
                        type='checkbox'
                        checked={lectureForm.isPreview}
                        onChange={(e) => setLectureForm({ ...lectureForm, isPreview: e.target.checked })}
                      />
                      Allow preview before enrollment
                    </label>
                    {lectureForm.videoUrl && (
                      <div className='aspect-video rounded-2xl overflow-hidden border border-border bg-black'>
                        <iframe
                          src={previewUrl}
                          title='Lecture preview'
                          className='w-full h-full'
                          allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                          allowFullScreen
                        />
                      </div>
                    )}
                    <button className='bg-primary w-full py-3 rounded-xl font-semibold hover:bg-purple-700 transition'>
                      Add Lecture
                    </button>
                  </form>
                </div>

                <div className='space-y-6'>
                  <div className='bg-dark rounded-2xl border border-border p-5'>
                    <h3 className='text-xl font-bold mb-4'>Course Lectures</h3>
                    <div className='space-y-3'>
                      {selectedCourse.lectures?.length ? (
                        selectedCourse.lectures.map((lecture) => (
                          <div key={lecture._id} className='border border-border rounded-xl p-4'>
                            <p className='font-semibold'>{lecture.title}</p>
                            <p className='text-sm text-gray-400'>
                              {lecture.isPreview ? 'Preview enabled' : 'Enrolled students only'}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className='text-gray-400'>No lectures added yet.</p>
                      )}
                    </div>
                  </div>

                  <form onSubmit={handleCreateQuiz} className='bg-dark rounded-2xl border border-border p-5 space-y-5'>
                    <div className='flex items-center justify-between gap-3'>
                      <div>
                        <h3 className='text-xl font-bold'>Create Quiz</h3>
                        <p className='text-sm text-gray-400 mt-1'>
                          Add multiple questions to this single course quiz.
                        </p>
                      </div>
                      <button
                        type='button'
                        onClick={() => setQuestions([...questions, newQuestion()])}
                        className='border border-border px-3 py-2 rounded-xl text-sm hover:border-primary transition'
                      >
                        Add Question
                      </button>
                    </div>

                    {questions.map((item, index) => (
                      <div key={index} className='border border-border rounded-xl p-4 space-y-3'>
                        <div className='flex items-center justify-between gap-3'>
                          <p className='font-semibold'>Question {index + 1}</p>
                          {questions.length > 1 && (
                            <button
                              type='button'
                              onClick={() => removeQuestion(index)}
                              className='text-sm text-red-300 hover:text-red-200 transition'
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <Input label='Question text' value={item.question} onChange={(value) => updateQuestion(index, 'question', value)} required />
                        {item.options.map((option, optionIndex) => (
                          <Input
                            key={optionIndex}
                            label={`Option ${optionIndex + 1}`}
                            value={option}
                            onChange={(value) => updateOption(index, optionIndex, value)}
                            required
                          />
                        ))}
                        <label className='block text-sm font-semibold'>
                          Correct answer
                          <select
                            value={item.correctAnswer}
                            onChange={(e) => updateQuestion(index, 'correctAnswer', Number(e.target.value))}
                            className='mt-2 w-full bg-card border border-border rounded-xl p-3 outline-none focus:border-primary transition'
                          >
                            {[0, 1, 2, 3].map((value) => (
                              <option key={value} value={value}>
                                Option {value + 1}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ))}

                    <button className='bg-primary w-full py-3 rounded-xl font-semibold hover:bg-purple-700 transition'>
                      Publish Quiz
                    </button>
                  </form>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', ...props }) {
  return (
    <label className='block text-sm font-semibold'>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className='mt-2 w-full bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
        {...props}
      />
    </label>
  );
}

function Textarea({ label, value, onChange, ...props }) {
  return (
    <label className='block text-sm font-semibold'>
      {label}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows='4'
        className='mt-2 w-full bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition resize-none'
        {...props}
      />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div className='bg-card rounded-2xl p-4 border border-border'>
      <p className='text-gray-400 text-xs'>{label}</p>
      <p className='text-2xl font-bold text-primary mt-1'>{value}</p>
    </div>
  );
}
