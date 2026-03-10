import React from 'react'
import SimpleTable from '../../components/SimpleTable'
import { Link } from 'react-router-dom'

const mock = [
  { id: 'p1', title: 'Hello World', author: 'Alice', status: 'published' },
  { id: 'p2', title: 'Review Me', author: 'Bob', status: 'pending' },
]

const Posts: React.FC = () => {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Posts</h1>
        <Link to="/admin/posts/new" className="text-sm text-blue-600">
          New post
        </Link>
      </div>

      <SimpleTable
        columns={[{ key: 'title', label: 'Title' }, { key: 'author', label: 'Author' }, { key: 'status', label: 'Status' }]}
        data={mock}
        renderRow={(item: any) => (
          <div className="flex gap-2">
            <Link to={`/admin/posts/${item.id}`} className="text-sm text-blue-600">
              View
            </Link>
          </div>
        )}
      />
    </div>
  )
}

export default Posts
