import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// CORS configuration - This fixes the CORS error
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());

// In-memory storage (replace with database in production)
let users = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@beachtime.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    isAdmin: true
  }
];

let avisos = [
  {
    id: 1,
    titulo: 'Bem-vindos ao Beach Time!',
    descricao: 'Estamos felizes em ter vocês aqui. Aproveitem nossas quadras e instalações!',
    adminName: 'Admin User',
    createdAt: new Date().toISOString()
  }
];

let nextUserId = 2;
let nextAvisoId = 2;

// Agendamentos storage
let agendamentos = [];
let nextAgendamentoId = 1;

// Quadras configuration
const quadras = [
  { id: 1, nome: 'Quadra Crescer', ativa: true },
  { id: 2, nome: 'Quadra Exata', ativa: true },
  { id: 3, nome: 'Quadra Fórmula Animal', ativa: true },
  { id: 4, nome: 'Quadra Laisa Borges', ativa: true },
  { id: 5, nome: 'Quadra Tron', ativa: true },
  { id: 6, nome: 'Quadra 60 Minutos', ativa: true }
];

// Horários e preços configuration
const horariosConfig = {
  inicio: 16, // 16:00
  fim: 22,    // 22:00
  precos: {
    '16:00-18:00': 40.00,
    '18:00-22:00': 50.00
  }
};

// Helper function to get price for a specific hour
const getPrecoHorario = (hora) => {
  if (hora >= 16 && hora < 18) {
    return 40.00;
  } else if (hora >= 18 && hora < 22) {
    return 50.00;
  }
  return 0;
};

// Helper function to format date for comparison
const formatDateKey = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acesso requerido' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'Usuário já existe com este email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: nextUserId++,
      name,
      email,
      password: hashedPassword,
      isAdmin: false
    };

    users.push(newUser);

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name, isAdmin: newUser.isAdmin },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        isAdmin: newUser.isAdmin
      }
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Credenciais inválidas' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Credenciais inválidas' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    message: 'Token válido',
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      isAdmin: req.user.isAdmin
    }
  });
});

// Avisos routes
app.get('/api/avisos', (req, res) => {
  res.json(avisos);
});

app.post('/api/avisos', authenticateToken, (req, res) => {
  try {
    const { titulo, descricao } = req.body;

    // Check if user is admin
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Acesso negado. Apenas administradores podem criar avisos.' });
    }

    const newAviso = {
      id: nextAvisoId++,
      titulo,
      descricao,
      adminName: req.user.name,
      createdAt: new Date().toISOString()
    };

    avisos.unshift(newAviso); // Add to beginning of array

    res.status(201).json({
      message: 'Aviso criado com sucesso',
      aviso: newAviso
    });
  } catch (error) {
    console.error('Erro ao criar aviso:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.delete('/api/avisos/:id', authenticateToken, (req, res) => {
  try {
    const avisoId = parseInt(req.params.id);

    // Check if user is admin
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: 'Acesso negado. Apenas administradores podem deletar avisos.' });
    }

    const avisoIndex = avisos.findIndex(a => a.id === avisoId);
    if (avisoIndex === -1) {
      return res.status(404).json({ message: 'Aviso não encontrado' });
    }

    avisos.splice(avisoIndex, 1);

    res.json({ message: 'Aviso deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar aviso:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Agendamento routes
app.get('/api/quadras', (req, res) => {
  res.json(quadras);
});

app.get('/api/horarios-config', (req, res) => {
  res.json(horariosConfig);
});

app.get('/api/disponibilidade', (req, res) => {
  try {
    const { data, quadraIds } = req.query;
    
    if (!data) {
      return res.status(400).json({ message: 'Data é obrigatória' });
    }

    const dataKey = formatDateKey(data);
    const quadrasConsulta = quadraIds ? quadraIds.split(',').map(id => parseInt(id)) : quadras.map(q => q.id);
    
    const disponibilidade = {};
    
    quadrasConsulta.forEach(quadraId => {
      disponibilidade[quadraId] = {};
      
      for (let hora = horariosConfig.inicio; hora < horariosConfig.fim; hora++) {
        const horaString = `${hora.toString().padStart(2, '0')}:00`;
        
        // Check if this time slot is already booked
        const agendado = agendamentos.some(agendamento => 
          agendamento.quadraIds.includes(quadraId) &&
          formatDateKey(agendamento.data) === dataKey &&
          agendamento.hora === hora &&
          agendamento.status !== 'cancelado'
        );
        
        disponibilidade[quadraId][horaString] = {
          disponivel: !agendado,
          preco: getPrecoHorario(hora)
        };
      }
    });
    
    res.json(disponibilidade);
  } catch (error) {
    console.error('Erro ao buscar disponibilidade:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.post('/api/agendamentos', authenticateToken, (req, res) => {
  try {
    const { quadraIds, data, hora, observacoes } = req.body;
    
    if (!quadraIds || !Array.isArray(quadraIds) || quadraIds.length === 0) {
      return res.status(400).json({ message: 'Pelo menos uma quadra deve ser selecionada' });
    }
    
    if (!data || !hora) {
      return res.status(400).json({ message: 'Data e hora são obrigatórias' });
    }
    
    const dataKey = formatDateKey(data);
    const horaNum = parseInt(hora);
    
    // Check if hour is within operating hours
    if (horaNum < horariosConfig.inicio || horaNum >= horariosConfig.fim) {
      return res.status(400).json({ message: 'Horário fora do funcionamento' });
    }
    
    // Check availability for all selected courts
    for (const quadraId of quadraIds) {
      const agendado = agendamentos.some(agendamento => 
        agendamento.quadraIds.includes(quadraId) &&
        formatDateKey(agendamento.data) === dataKey &&
        agendamento.hora === horaNum &&
        agendamento.status !== 'cancelado'
      );
      
      if (agendado) {
        const quadraNome = quadras.find(q => q.id === quadraId)?.nome || `Quadra ${quadraId}`;
        return res.status(400).json({ 
          message: `${quadraNome} já está ocupada neste horário` 
        });
      }
    }
    
    // Calculate total price
    const precoUnitario = getPrecoHorario(horaNum);
    const precoTotal = precoUnitario * quadraIds.length;
    
    // Create booking
    const novoAgendamento = {
      id: nextAgendamentoId++,
      userId: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      quadraIds,
      data,
      hora: horaNum,
      precoUnitario,
      precoTotal,
      observacoes: observacoes || '',
      status: 'confirmado',
      createdAt: new Date().toISOString()
    };
    
    agendamentos.push(novoAgendamento);
    
    res.status(201).json({
      message: 'Agendamento criado com sucesso',
      agendamento: novoAgendamento
    });
  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.get('/api/agendamentos', authenticateToken, (req, res) => {
  try {
    // Users can only see their own bookings, admins can see all
    const userAgendamentos = req.user.isAdmin 
      ? agendamentos 
      : agendamentos.filter(a => a.userId === req.user.id);
    
    // Add quadra names to the response
    const agendamentosComNomes = userAgendamentos.map(agendamento => ({
      ...agendamento,
      quadraNomes: agendamento.quadraIds.map(id => 
        quadras.find(q => q.id === id)?.nome || `Quadra ${id}`
      )
    }));
    
    res.json(agendamentosComNomes);
  } catch (error) {
    console.error('Erro ao buscar agendamentos:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

app.delete('/api/agendamentos/:id', authenticateToken, (req, res) => {
  try {
    const agendamentoId = parseInt(req.params.id);
    const agendamentoIndex = agendamentos.findIndex(a => a.id === agendamentoId);
    
    if (agendamentoIndex === -1) {
      return res.status(404).json({ message: 'Agendamento não encontrado' });
    }
    
    const agendamento = agendamentos[agendamentoIndex];
    
    // Users can only cancel their own bookings, admins can cancel any
    if (!req.user.isAdmin && agendamento.userId !== req.user.id) {
      return res.status(403).json({ message: 'Acesso negado' });
    }
    
    // Mark as cancelled instead of deleting
    agendamentos[agendamentoIndex].status = 'cancelado';
    agendamentos[agendamentoIndex].cancelledAt = new Date().toISOString();
    
    res.json({ message: 'Agendamento cancelado com sucesso' });
  } catch (error) {
    console.error('Erro ao cancelar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API endpoints available:`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/auth/verify`);
  console.log(`   GET  /api/avisos`);
  console.log(`   POST /api/avisos`);
  console.log(`   DELETE /api/avisos/:id`);
  console.log(`   GET  /api/quadras`);
  console.log(`   GET  /api/horarios-config`);
  console.log(`   GET  /api/disponibilidade`);
  console.log(`   POST /api/agendamentos`);
  console.log(`   GET  /api/agendamentos`);
  console.log(`   DELETE /api/agendamentos/:id`);
  console.log(`🌐 CORS enabled for: http://localhost:5173, http://localhost:5174, http://localhost:3000`);
  console.log(`✅ Sistema de agendamento funcionando!`);
});
