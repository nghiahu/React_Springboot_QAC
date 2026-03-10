import React from 'react'
import { useParams, Link } from 'react-router-dom'

const PostDetail: React.FC = () => {
  const { id } = useParams()

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Post detail</h1>
        <Link to="/admin/posts" className="text-sm text-gray-600">
          Back
        </Link>
      </div>
      <div className="bg-white p-4 rounded shadow">
        <p>
          <strong>ID:</strong> {id}
        </p>
        <p>
          <strong>Title:</strong> Example title
        </p>
        <p>
          <strong>Author:</strong> Example author
        </p>
        <p>
          <strong>Content:</strong> Lorem ipsum dolor sit amet...
        </p>
      </div>
    </div>
  )
}

export default PostDetail
