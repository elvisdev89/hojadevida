import { Link } from 'react-router'

function HomePage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Welcome</h1>
      <p className="mt-4 text-gray-700">
        Start by filling in your{' '}
        <Link to="/profile" className="text-blue-700 underline">
          profile
        </Link>
        .
      </p>
    </>
  )
}

export default HomePage
