import { useEffect, useState } from 'react'
import { Alert, Descriptions, Spin } from 'antd'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { api, uploadRoomPhoto } from '../../api'
import type { RootState } from '../../store'
import { RoomImage } from '../../utils/image'

// GET /room/:id returns the raw rooms row, so fields are snake_case
interface RoomRow {
  room_name: string | null
  description: string
  price: number
  phone_number: string
  images: string
  is_available: boolean
  is_parking_available: boolean
  user_id: number
}

const RoomDetail = () => {
  const { roomId } = useParams()
  const [room, setRoom] = useState<RoomRow>()
  const [error, setError] = useState<string>()
  const [upload, setUpload] = useState<{ busy?: boolean; error?: string }>({})
  const user = useSelector((state: RootState) => state.auth.user)

  useEffect(() => {
    let current = true
    api(`/room/${roomId}`)
      .then(res => current && setRoom(res.data))
      .catch(e => current && setError(e.message))
    return () => { current = false }
  }, [roomId])

  if (error) return <Alert type="error" message={error} />
  if (!room) return <Spin />

  return (
    <article className="room-card">
      <RoomImage src={room.images} width={1100} alt={room.room_name ?? 'Room'} />
      {(user?.id === room.user_id || user?.role === 'admin') && (
        <div className="body">
          <label>
            {upload.busy ? 'Uploading…' : 'Change photo'}{' '}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={upload.busy}
              onChange={e => {
                const file = e.target.files?.[0]
                if (!file) return
                setUpload({ busy: true })
                uploadRoomPhoto(roomId!, file)
                  .then(images => { setRoom({ ...room, images }); setUpload({}) })
                  .catch(err => setUpload({ error: err.message }))
              }} />
          </label>
          {upload.error && <Alert type="error" message={upload.error} />}
        </div>
      )}
      <Descriptions column={1} title={room.room_name ?? 'Room'} className="body">
        <Descriptions.Item label="Price">Rs. {room.price.toLocaleString()} / month</Descriptions.Item>
        <Descriptions.Item label="Contact">{room.phone_number}</Descriptions.Item>
        <Descriptions.Item label="Available">{room.is_available ? 'Yes' : 'No'}</Descriptions.Item>
        <Descriptions.Item label="Parking">{room.is_parking_available ? 'Yes' : 'No'}</Descriptions.Item>
        <Descriptions.Item label="Description">{room.description}</Descriptions.Item>
      </Descriptions>
    </article>
  )
}

export default RoomDetail
