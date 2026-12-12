import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Col, Empty, Input, Row } from 'antd'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { RoomImage } from '../../utils/image'

interface Room {
  id: number
  roomName: string | null
  description: string
  price: number
  addressName: string
  images: string
  isAvailable: boolean
}

const Rooms = () => {
  const [rooms, setRooms] = useState<Room[]>([])
  const [query, setQuery] = useState('')
  const [nextCursor, setNextCursor] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()
  // A new search can finish before an older request; only the latest one may update the list
  const latest = useRef(0)

  const load = async (search: string, cursor?: number) => {
    const request = ++latest.current
    setLoading(true)
    setError(undefined)
    try {
      const params = new URLSearchParams({ limit: '20' })
      if (search) params.set('query', search)
      if (cursor) params.set('cursor', String(cursor))
      const res = await api(`/room?${params}`)
      if (request !== latest.current) return
      setRooms(prev => cursor ? [...prev, ...res.data] : res.data)
      setNextCursor(res.nextCursor)
    } catch (e) {
      if (request === latest.current) setError((e as Error).message)
    } finally {
      if (request === latest.current) setLoading(false)
    }
  }

  useEffect(() => { load('') }, [])

  return (
    <>
      <Input.Search placeholder="Search rooms by name" allowClear enterButton loading={loading} style={{ marginBottom: 16 }}
        onSearch={(value) => { setQuery(value); load(value) }} />
      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} />}
      {!loading && !error && rooms.length === 0 && <Empty description="No rooms found" />}
      <Row gutter={[16, 16]}>
        {rooms.map(room => (
          <Col key={room.id} xs={24} sm={12} md={8}>
            <Link to={`/rooms/${room.id}`} className="room-card">
              <RoomImage src={room.images} width={360} alt={room.roomName ?? 'Room'} />
              <div className="body">
                <h3>{room.roomName ?? 'Room'}</h3>
                <p className="muted">{room.addressName}</p>
                <p className="price">Rs. {room.price?.toLocaleString()} / month</p>
              </div>
            </Link>
          </Col>
        ))}
      </Row>
      {nextCursor && (
        <Button block loading={loading} style={{ marginTop: 16 }} onClick={() => load(query, nextCursor)}>Load more</Button>
      )}
    </>
  )
}

export default Rooms
