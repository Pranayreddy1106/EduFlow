import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';

export default function CourseCard({ course }) {
  const students = Array.isArray(course.students) ? course.students.length : course.students || 0;
  const rating = course.averageRating || course.rating || 0;

  return (
    <Link
      to={`/courses/${course._id}`}
      className='bg-card rounded-3xl overflow-hidden border border-border hover:scale-[1.02] transition duration-300 hover:border-primary'
    >
      <div className='relative'>
        <img
          src={course.thumbnail || 'https://via.placeholder.com/400x200?text=No+Image'}
          alt={course.title}
          className='h-48 w-full object-cover'
        />
        <div className='absolute top-3 right-3 bg-primary px-3 py-1 rounded-full text-sm font-semibold'>
          {course.price ? `$${course.price}` : 'Free'}
        </div>
      </div>

      <div className='p-5'>
        <h2 className='text-lg font-semibold line-clamp-2'>
          {course.title}
        </h2>

        <p className='text-gray-400 mt-2 line-clamp-2 text-sm'>
          {course.description}
        </p>

        <div className='flex items-center gap-2 mt-4'>
          <FaStar className='text-yellow-400' />
          <span className='text-sm'>{rating ? rating.toFixed?.(1) || rating : 'New'}</span>
          <span className='text-gray-500 text-sm'>({students} students)</span>
        </div>

        <button className='mt-4 bg-primary px-4 py-2 rounded-xl w-full hover:bg-purple-700 transition font-semibold'>
          View Course
        </button>
      </div>
    </Link>
  );
}
