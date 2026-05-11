export default function CourseFilter({ onSearch, onFilter }) {
  return (
    <div className='bg-card rounded-3xl p-6 border border-border mb-8'>
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <input
          type='text'
          placeholder='Search courses...'
          onChange={(e) => onSearch(e.target.value)}
          className='bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
        />

        <select
          onChange={(e) => onFilter('category', e.target.value)}
          className='bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
        >
          <option value=''>All Categories</option>
          <option value='Web Development'>Web Development</option>
          <option value='Mobile Development'>Mobile Development</option>
          <option value='Data Science'>Data Science</option>
          <option value='UI/UX Design'>UI/UX Design</option>
        </select>

        <select
          onChange={(e) => onFilter('level', e.target.value)}
          className='bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
        >
          <option value=''>All Levels</option>
          <option value='Beginner'>Beginner</option>
          <option value='Intermediate'>Intermediate</option>
          <option value='Advanced'>Advanced</option>
        </select>

        <select
          onChange={(e) => onFilter('sort', e.target.value)}
          className='bg-dark border border-border rounded-xl p-3 outline-none focus:border-primary transition'
        >
          <option value=''>Sort By</option>
          <option value='Newest'>Newest</option>
          <option value='Most Popular'>Most Popular</option>
          <option value='Rating'>Rating</option>
          <option value='Price: Low to High'>Price: Low to High</option>
          <option value='Price: High to Low'>Price: High to Low</option>
        </select>
      </div>
    </div>
  );
}
