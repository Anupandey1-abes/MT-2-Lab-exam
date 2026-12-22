import express from "express";

const app = express();
const PORT = 4500;

let rooms = [
  {
    id: 1,
    name: "Cozy Standard",
    type: "Standard",
    view: "City View",
    pricePerNight: 2500,
    roomsLeft: 6
  },
  {
    id: 2,
    name: "Royal Deluxe",
    type: "Deluxe",
    view: "Sea View",
    pricePerNight: 4500,
    roomsLeft: 0
  },
  {
    id: 3,
    name: "Garden Standard",
    type: "Standard",
    view: "Garden View",
    pricePerNight: 2800,
    roomsLeft: 4
  }
];

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use(express.json());

// Q1: Welcome page
app.get("/", (req, res) => {
  res.status(200).send(`
    <h1>Welcome to Grand Stay Hotel</h1>
    <p>Enjoy your comfortable stay!</p>
  `);
});

// Q1: Facilities
app.get("/facilities", (req, res) => {
  res.send(`
    <h1>Grand Stay Hotel</h1>
    <h2>Facilities</h2>
    <p>Check-in: 12:00 PM</p>
    <p>Check-out: 11:00 AM</p>
    <ul>
      <li>Free Wi-Fi</li>
      <li>Restaurant</li>
      <li>Swimming Pool</li>
      <li>Room Service</li>
      <li>Free Parking</li>
    </ul>
  `);
});

// Q2: Get all rooms
app.get("/rooms", (req, res) => {
  res.status(200).json(rooms);
});

// Q2: Available rooms
app.get("/rooms/available", (req, res) => {
  const available = rooms.filter(
    room => room.roomsLeft > 0
  );
  res.json(available);
});

// Q2: Get room by ID
app.get("/rooms/:id", (req, res) => {
  const room = rooms.find(
    r => r.id === Number(req.params.id)
  );

  if (!room) {
    return res.status(404).json({
      message: "Room not found"
    });
  }

  res.json(room);
});

// Q3: Add room
app.post("/rooms", (req, res) => {
  const { id, name, type, view, pricePerNight, roomsLeft } = req.body;

  if (
    id === undefined || !name || !type || !view ||
    pricePerNight === undefined || roomsLeft === undefined ||
    !Number.isInteger(Number(id)) ||
    !Number.isFinite(Number(pricePerNight)) ||
    Number(pricePerNight) <= 0 ||
    !Number.isInteger(Number(roomsLeft)) ||
    Number(roomsLeft) < 0
  ) {
    return res.status(400).json({
      message: "Invalid or missing fields"
    });
  }

  if (rooms.some(r => r.id === Number(id))) {
    return res.status(409).json({
      message: "Room ID already exists"
    });
  }

  const newRoom = {
    id: Number(id),
    name,
    type,
    view,
    pricePerNight: Number(pricePerNight),
    roomsLeft: Number(roomsLeft)
  };

  rooms.push(newRoom);

  res.status(201).json({
    message: "Room added successfully",
    room: newRoom
  });
});

// Q3: Update room
app.put("/rooms/:id", (req, res) => {
  const room = rooms.find(
    r => r.id === Number(req.params.id)
  );

  if (!room) {
    return res.status(404).json({
      message: "Room not found"
    });
  }

  const { id, ...updates } = req.body;

  if (
    updates.pricePerNight !== undefined &&
    (!Number.isFinite(Number(updates.pricePerNight)) ||
      Number(updates.pricePerNight) <= 0)
  ) {
    return res.status(400).json({
      message: "Invalid price"
    });
  }

  Object.assign(room, updates);

  res.json({
    message: "Room updated successfully",
    room
  });
});

// Q3: Delete room
app.delete("/rooms/:id", (req, res) => {
  const index = rooms.findIndex(
    r => r.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Room not found"
    });
  }

  const deleted = rooms.splice(index, 1);

  res.json({
    message: "Room deleted successfully",
    room: deleted[0]
  });
});

// Q4: Unknown route
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Error middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      message: "Invalid JSON"
    });
  }

  res.status(500).json({
    message: "Internal server error"
  });
});

app.listen(PORT, () => {
  console.log(
    `Express Server running at http://localhost:${PORT}`
  );
});