import { useCallback, useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import CourseGrid from '../components/courses/CourseGrid';
import CourseFilter from '../components/courses/CourseFilter';
import Loading from '../components/common/Loading';
import courseService from '../services/courseService';
import { useSearchParams } from 'react-router-dom';

export default function AllCourses() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  const filterCourses = useCallback((items, term) => {
    const query = term.toLowerCase();
    return items.filter((course) => {
      const title = course.title || '';
      const description = course.description || '';
      return (
        title.toLowerCase().includes(query) ||
        description.toLowerCase().includes(query)
      );
    });
  }, []);

  const fetchCourses = useCallback(async () => {
    try {
      const courseList = await courseService.getAllCourses();
      setCourses(courseList);
      setFilteredCourses(filterCourses(courseList, searchQuery));
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError(err.response?.data?.message || 'Unable to load courses from the API');
    } finally {
      setLoading(false);
    }
  }, [filterCourses, searchQuery]);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
    setFilteredCourses(filterCourses(courses, term));
  }, [courses, filterCourses]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (courses.length || searchQuery) {
      handleSearch(searchQuery);
    }
  }, [courses.length, handleSearch, searchQuery]);

  const handleFilter = (type, value) => {
    let filtered = [...courses];

    if (searchTerm) {
      filtered = filtered.filter((course) =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (type === 'category' && value) {
      filtered = filtered.filter((course) => course.category === value);
    }

    if (type === 'level' && value) {
      filtered = filtered.filter((course) => course.level === value);
    }

    if (type === 'sort' && value) {
      if (value === 'Newest') {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (value === 'Rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (value === 'Most Popular') {
        filtered.sort((a, b) => b.students - a.students);
      } else if (value === 'Price: Low to High') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (value === 'Price: High to Low') {
        filtered.sort((a, b) => b.price - a.price);
      }
    }

    setFilteredCourses(filtered);
  };

  if (loading) return <Loading />;

  return (
    <div>
      <Navbar />

      <div className='p-6 md:p-10'>
        <div className='mb-12'>
          <h1 className='text-3xl md:text-5xl font-bold mb-3'>All Courses</h1>
          <p className='text-gray-400 text-lg'>
            Explore our collection of {courses.length} premium courses
          </p>
        </div>

        <CourseFilter onSearch={handleSearch} onFilter={handleFilter} />

        {error && (
          <div className='bg-red-500/15 border border-red-500 text-red-300 rounded-2xl p-4 mb-8'>
            {error}
          </div>
        )}

        {filteredCourses.length > 0 ? (
          <CourseGrid courses={filteredCourses} />
        ) : (
          <div className='text-center py-20'>
            <p className='text-2xl text-gray-400'>
              No courses found. Try adjusting your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
