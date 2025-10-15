const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'ogahuboffice-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Email configuration
const emailTransporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com', // Change this
    pass: 'your-app-password' // Change this
  }
});

// Email sending function
async function sendEmail(to, subject, html) {
  try {
    const mailOptions = {
      from: 'ogahuboffice@system.com',
      to: to,
      subject: subject,
      html: html
    };
    
    await emailTransporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email sending failed:', error);
  }
}

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});
const upload = multer({ storage: storage });

// Ensure uploads directory exists
if (!fs.existsSync('public/uploads')) {
  fs.mkdirSync('public/uploads', { recursive: true });
}

// Data storage
const DATA_FILE = 'data.json';

// Initialize data
function initializeData() {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = {
      users: [
        {
          id: 1,
          name: "Super Admin",
          email: "admin@ogahuboffice.com",
          phone: "+2348012345678",
          password: "$2a$10$8K1p/a0dR7lR0d.2Z4lCbuYr2QcA8qk8Z8b8c8v8v8v8v8v8v8v8v8v8v",
          role: "admin",
          wallet: 0,
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Manager User",
          email: "manager@ogahuboffice.com",
          phone: "+2348023456789",
          password: "$2a$10$8K1p/a0dR7lR0d.2Z4lCbuYr2QcA8qk8Z8b8c8v8v8v8v8v8v8v8v8v",
          role: "manager",
          wallet: 0,
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 3,
          name: "Staff User",
          email: "staff@ogahuboffice.com",
          phone: "+2348034567890",
          password: "$2a$10$8K1p/a0dR7lR0d.2Z4lCbuYr2QcA8qk8Z8b8c8v8v8v8v8v8v8v8v8v",
          role: "staff",
          wallet: 0,
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 4,
          name: "Cashier User",
          email: "cashier@ogahuboffice.com",
          phone: "+2348045678901",
          password: "$2a$10$8K1p/a0dR7lR0d.2Z4lCbuYr2QcA8qk8Z8b8c8v8v8v8v8v8v8v8v8v",
          role: "cashier",
          wallet: 0,
          status: "active",
          createdAt: new Date().toISOString()
        }
      ],
      products: [
        {
          id: 1,
          name: "MTN Airtime - ₦100",
          category: "airtime",
          network: "MTN",
          amount: 100,
          price: 100,
          discount: 0,
          type: "airtime",
          description: "MTN airtime recharge",
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "GLO 1GB - 30 days",
          category: "data",
          network: "GLO",
          dataSize: "1GB",
          validity: "30 days",
          price: 500,
          type: "data",
          description: "GLO data plan - 1GB valid for 30 days",
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 3,
          name: "AIRTEL 2GB - 30 days",
          category: "data",
          network: "AIRTEL",
          dataSize: "2GB",
          validity: "30 days",
          price: 1000,
          type: "data",
          description: "AIRTEL data plan - 2GB valid for 30 days",
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 4,
          name: "9MOBILE 500MB - 30 days",
          category: "data",
          network: "9MOBILE",
          dataSize: "500MB",
          validity: "30 days",
          price: 300,
          type: "data",
          description: "9MOBILE data plan - 500MB valid for 30 days",
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 5,
          name: "IKEDC Electricity",
          category: "bills",
          billType: "ELECTRICITY",
          provider: "IKEDC",
          amount: 0,
          price: 0,
          fee: 100,
          type: "bills",
          description: "Electricity payment for IKEDC",
          status: "active",
          createdAt: new Date().toISOString()
        },
        {
          id: 6,
          name: "DSTV Subscription",
          category: "bills",
          billType: "TV SUBSCRIPTION",
          provider: "DSTV",
          amount: 0,
          price: 0,
          fee: 100,
          type: "bills",
          description: "DSTV subscription payment",
          status: "active",
          createdAt: new Date().toISOString()
        }
      ],
      assignments: [],
      projects: [],
      orders: [],
      transactions: [],
      walletTransactions: [],
      notifications: [],
      settings: {
        systemName: "Ogahuboffice",
        adminEmail: "admin@ogahuboffice.com",
        supportPhone: "+2349012345678",
        commissions: {
          airtime: 2,
          data: 3,
          bills: 4
        }
      },
      systemWallet: {
        balance: 100000,
        history: []
      }
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
}

// Load data
function loadData() {
  initializeData();
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

// Save data
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Role-based middleware
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function requireManager(req, res, next) {
  if (!['admin', 'manager'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Manager access required' });
  }
  next();
}

function requireStaff(req, res, next) {
  if (!['admin', 'manager', 'staff'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Staff access required' });
  }
  next();
}

// Add notification
function addNotification(userId, title, message, type = 'info') {
  const data = loadData();
  const notification = {
    id: Date.now(),
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString()
  };
  data.notifications.push(notification);
  saveData(data);
  return notification;
}

// Routes

// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, password, role = 'user' } = req.body;
    const data = loadData();

    // Check if user exists
    if (data.users.find(user => user.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = {
      id: Date.now(),
      name,
      email,
      phone,
      password: hashedPassword,
      role: role,
      wallet: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    data.users.push(user);
    saveData(data);

    // Send welcome email
    await sendEmail(email, 'Welcome to Ogahuboffice!', `
      <h2>Welcome to Ogahuboffice, ${name}!</h2>
      <p>Your account has been created successfully.</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Role:</strong> ${role}</p>
      <p>You can now login to your account and start using our services.</p>
    `);

    // Add notification
    addNotification(user.id, 'Welcome!', 'Your account has been created successfully', 'success');

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = loadData();

    const user = data.users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    // For demo - allow login with "password123" for any user
    let validPassword = false;
    if (password === 'password123') {
      validPassword = true;
    } else {
      validPassword = await bcrypt.compare(password, user.password);
    }

    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid password' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        wallet: user.wallet
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get dashboard stats
app.get('/api/dashboard', authenticateToken, (req, res) => {
  const data = loadData();
  
  const totalUsers = data.users.length;
  const totalProducts = data.products.length;
  const totalOrders = data.orders.length;
  const totalRevenue = data.systemWallet.balance;
  
  const recentOrders = data.orders.slice(-5).reverse().map(order => ({
    id: order.id,
    productName: order.productName,
    userName: order.userName,
    amount: order.amount,
    status: order.status,
    createdAt: order.createdAt
  }));

  const stats = {
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    recentOrders
  };
  
  res.json(stats);
});

// Get user dashboard
app.get('/api/user-dashboard', authenticateToken, (req, res) => {
  const data = loadData();
  const userOrders = data.orders.filter(order => order.userId === req.user.id);
  const userTransactions = data.transactions.filter(t => t.userId === req.user.id);
  const userNotifications = data.notifications.filter(n => n.userId === req.user.id && !n.read);
  
  const stats = {
    walletBalance: data.users.find(u => u.id === req.user.id).wallet,
    totalOrders: userOrders.length,
    recentOrders: userOrders.slice(-5).reverse(),
    recentTransactions: userTransactions.slice(-5).reverse(),
    unreadNotifications: userNotifications.length
  };
  
  res.json(stats);
});

// Get all users (Admin/Manager only)
app.get('/api/users', authenticateToken, requireManager, (req, res) => {
  const data = loadData();
  const users = data.users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    wallet: user.wallet,
    status: user.status,
    createdAt: user.createdAt
  }));
  res.json(users);
});

// Get all products
app.get('/api/products', authenticateToken, (req, res) => {
  const data = loadData();
  res.json(data.products);
});

// Get products by category
app.get('/api/products/category/:category', authenticateToken, (req, res) => {
  const { category } = req.params;
  const data = loadData();
  const products = data.products.filter(product => product.category === category);
  res.json(products);
});

// Get all orders
app.get('/api/orders', authenticateToken, (req, res) => {
  const data = loadData();
  let orders = data.orders;
  
  // Filter by role
  if (req.user.role === 'user') {
    orders = orders.filter(order => order.userId === req.user.id);
  } else if (req.user.role === 'cashier') {
    // Cashiers can see all orders but only manage their own
    orders = orders;
  }
  
  res.json(orders);
});

// Create product (Admin/Manager only)
app.post('/api/products', authenticateToken, requireManager, (req, res) => {
  try {
    const { name, category, price, description, network, dataSize, validity, provider, billType } = req.body;
    const data = loadData();

    const product = {
      id: Date.now(),
      name,
      category,
      price: parseFloat(price),
      description,
      network,
      dataSize,
      validity,
      provider,
      billType,
      status: "active",
      createdAt: new Date().toISOString()
    };

    data.products.push(product);
    saveData(data);

    res.json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Create airtime product
app.post('/api/products/airtime', authenticateToken, requireManager, (req, res) => {
  try {
    const { network, amount, discount } = req.body;
    const data = loadData();

    const product = {
      id: Date.now(),
      name: `${network} Airtime - ₦${amount}`,
      category: "airtime",
      network,
      amount: parseFloat(amount),
      price: parseFloat(amount) * (1 - (discount || 0) / 100),
      discount: discount || 0,
      type: "airtime",
      description: `${network} airtime recharge`,
      status: "active",
      createdAt: new Date().toISOString()
    };

    data.products.push(product);
    saveData(data);

    res.json({ message: 'Airtime product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create airtime product' });
  }
});

// Create data product
app.post('/api/products/data', authenticateToken, requireManager, (req, res) => {
  try {
    const { network, dataSize, validity, price } = req.body;
    const data = loadData();

    const product = {
      id: Date.now(),
      name: `${network} ${dataSize} - ${validity}`,
      category: "data",
      network,
      dataSize,
      validity,
      price: parseFloat(price),
      type: "data",
      description: `${network} data plan - ${dataSize} valid for ${validity}`,
      status: "active",
      createdAt: new Date().toISOString()
    };

    data.products.push(product);
    saveData(data);

    res.json({ message: 'Data product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create data product' });
  }
});

// Create bills product
app.post('/api/products/bills', authenticateToken, requireManager, (req, res) => {
  try {
    const { billType, provider, amount, fee } = req.body;
    const data = loadData();

    const product = {
      id: Date.now(),
      name: `${billType} - ${provider}`,
      category: "bills",
      billType,
      provider,
      amount: parseFloat(amount),
      price: parseFloat(amount) + (fee || 0),
      fee: fee || 0,
      type: "bills",
      description: `${billType} payment for ${provider}`,
      status: "active",
      createdAt: new Date().toISOString()
    };

    data.products.push(product);
    saveData(data);

    res.json({ message: 'Bills product created successfully', product });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create bills product' });
  }
});

// Purchase product
app.post('/api/purchase', authenticateToken, (req, res) => {
  try {
    const { productId, phoneNumber, meterNumber, smartcardNumber, quantity = 1 } = req.body;
    const data = loadData();

    const product = data.products.find(p => p.id === productId);
    const user = data.users.find(u => u.id === req.user.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (user.wallet < product.price * quantity) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Deduct from user's wallet
    user.wallet -= product.price * quantity;

    // Add to system wallet
    data.systemWallet.balance += product.price * quantity;

    // Create order
    const order = {
      id: Date.now(),
      userId: req.user.id,
      userName: user.name,
      productId: product.id,
      productName: product.name,
      amount: product.price * quantity,
      status: "completed",
      category: product.category,
      details: {
        phoneNumber: phoneNumber,
        meterNumber: meterNumber,
        smartcardNumber: smartcardNumber,
        quantity: quantity
      },
      createdAt: new Date().toISOString()
    };

    data.orders.push(order);

    // Add transaction record
    const transaction = {
      id: Date.now(),
      userId: req.user.id,
      type: "purchase",
      amount: -product.price * quantity,
      description: `Purchase: ${product.name}`,
      status: "completed",
      date: new Date().toISOString()
    };
    data.transactions.push(transaction);

    // Send email notification
    sendEmail(user.email, 'Purchase Successful!', `
      <h2>Purchase Confirmation</h2>
      <p>Your purchase was successful!</p>
      <p><strong>Product:</strong> ${product.name}</p>
      <p><strong>Amount:</strong> ₦${product.price * quantity}</p>
      <p><strong>New Balance:</strong> ₦${user.wallet}</p>
      <p>Thank you for using Ogahuboffice!</p>
    `);

    // Add notification
    addNotification(user.id, 'Purchase Successful', `You purchased ${product.name} for ₦${product.price * quantity}`, 'success');

    saveData(data);

    res.json({ 
      message: 'Purchase successful!', 
      order,
      newBalance: user.wallet
    });
  } catch (error) {
    res.status(500).json({ error: 'Purchase failed' });
  }
});

// Fund user wallet
app.post('/api/wallet/fund', authenticateToken, (req, res) => {
  try {
    const { amount, paymentMethod = "manual" } = req.body;
    const data = loadData();

    const user = data.users.find(u => u.id === req.user.id);
    user.wallet += parseFloat(amount);

    // Add transaction record
    const transaction = {
      id: Date.now(),
      userId: req.user.id,
      type: "deposit",
      amount: parseFloat(amount),
      description: `Wallet funding via ${paymentMethod}`,
      status: "completed",
      date: new Date().toISOString()
    };
    data.walletTransactions.push(transaction);

    // Send email notification
    sendEmail(user.email, 'Wallet Funded Successfully!', `
      <h2>Wallet Funding Confirmation</h2>
      <p>Your wallet has been funded successfully!</p>
      <p><strong>Amount:</strong> ₦${amount}</p>
      <p><strong>New Balance:</strong> ₦${user.wallet}</p>
      <p><strong>Payment Method:</strong> ${paymentMethod}</p>
      <p>Thank you for using Ogahuboffice!</p>
    `);

    // Add notification
    addNotification(user.id, 'Wallet Funded', `Your wallet was funded with ₦${amount}`, 'success');

    saveData(data);

    res.json({ 
      message: 'Wallet funded successfully!', 
      newBalance: user.wallet 
    });
  } catch (error) {
    res.status(500).json({ error: 'Wallet funding failed' });
  }
});

// Withdraw from wallet
app.post('/api/wallet/withdraw', authenticateToken, (req, res) => {
  try {
    const { amount, bankName, accountNumber, accountName } = req.body;
    const data = loadData();

    const user = data.users.find(u => u.id === req.user.id);

    if (user.wallet < parseFloat(amount)) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    user.wallet -= parseFloat(amount);

    // Add transaction record
    const transaction = {
      id: Date.now(),
      userId: req.user.id,
      type: "withdrawal",
      amount: -parseFloat(amount),
      description: `Withdrawal to ${bankName} - ${accountNumber}`,
      status: "pending", // Admin needs to approve withdrawals
      bankDetails: { bankName, accountNumber, accountName },
      date: new Date().toISOString()
    };
    data.walletTransactions.push(transaction);

    // Send email notification
    sendEmail(user.email, 'Withdrawal Request Submitted!', `
      <h2>Withdrawal Request Received</h2>
      <p>Your withdrawal request has been submitted successfully!</p>
      <p><strong>Amount:</strong> ₦${amount}</p>
      <p><strong>Bank:</strong> ${bankName}</p>
      <p><strong>Account:</strong> ${accountNumber}</p>
      <p><strong>Status:</strong> Pending Admin Approval</p>
      <p>You will be notified once your withdrawal is approved.</p>
    `);

    // Add notification
    addNotification(user.id, 'Withdrawal Request', `Withdrawal of ₦${amount} to ${bankName} is pending approval`, 'info');

    saveData(data);

    res.json({ 
      message: 'Withdrawal request submitted! Admin approval required.', 
      newBalance: user.wallet 
    });
  } catch (error) {
    res.status(500).json({ error: 'Withdrawal failed' });
  }
});

// Get wallet transactions
app.get('/api/wallet/transactions', authenticateToken, (req, res) => {
  const data = loadData();
  let transactions = data.walletTransactions;
  
  if (req.user.role === 'user') {
    transactions = transactions.filter(t => t.userId === req.user.id);
  }
  
  res.json(transactions);
});

// Get notifications
app.get('/api/notifications', authenticateToken, (req, res) => {
  const data = loadData();
  let notifications = data.notifications.filter(n => n.userId === req.user.id);
  notifications = notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(notifications);
});

// Mark notification as read
app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const data = loadData();
    
    const notification = data.notifications.find(n => n.id === parseInt(id) && n.userId === req.user.id);
    if (notification) {
      notification.read = true;
      saveData(data);
    }
    
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// ASSIGNMENT/PROJECT REQUEST ROUTES

// Create assignment/project request (USER submits requirements)
app.post('/api/request', authenticateToken, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { type, title, description, subject, deadline, budget } = req.body;
    const data = loadData();

    const requestItem = {
      id: Date.now(),
      userId: req.user.id,
      userName: data.users.find(u => u.id === req.user.id).name,
      userEmail: data.users.find(u => u.id === req.user.id).email,
      type: type, // 'assignment' or 'project'
      title,
      description,
      subject,
      deadline,
      budget: parseFloat(budget) || 0,
      requirementsFile: `/uploads/${req.file.filename}`, // User uploads requirements
      requirementsFileName: req.file.originalname,
      status: "pending", // pending, in-progress, completed
      createdAt: new Date().toISOString(),
      solutions: [] // Admin/Staff will upload solutions here
    };

    if (type === 'assignment') {
      data.assignments.push(requestItem);
    } else if (type === 'project') {
      data.projects.push(requestItem);
    }

    // Send email notification to user
    sendEmail(requestItem.userEmail, 'Request Submitted Successfully!', `
      <h2>${type.charAt(0).toUpperCase() + type.slice(1)} Request Submitted</h2>
      <p>Your ${type} request has been submitted successfully!</p>
      <p><strong>Title:</strong> ${title}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>
      <p><strong>Budget:</strong> ₦${budget}</p>
      <p>Our team will review your request and provide a solution soon.</p>
    `);

    // Add notification for user
    addNotification(requestItem.userId, 'Request Submitted', `Your ${type} "${title}" has been submitted`, 'info');

    // Notify admin/staff
    const adminUsers = data.users.filter(u => ['admin', 'manager', 'staff'].includes(u.role));
    adminUsers.forEach(admin => {
      addNotification(admin.id, 'New Request', `New ${type} request from ${requestItem.userName}`, 'info');
      
      sendEmail(admin.email, `New ${type} Request`, `
        <h2>New ${type} Request</h2>
        <p><strong>Student:</strong> ${requestItem.userName}</p>
        <p><strong>Title:</strong> ${title}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>
        <p>Please review and upload the solution.</p>
      `);
    });

    saveData(data);

    res.json({ 
      message: 'Request submitted successfully! Our team will work on it.', 
      request: requestItem 
    });
  } catch (error) {
    res.status(500).json({ error: 'Request submission failed' });
  }
});

// Admin/Staff uploads solution for assignment/project
app.post('/api/upload-solution', authenticateToken, requireStaff, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No solution file uploaded' });
    }

    const { requestId, requestType, notes, price } = req.body;
    const data = loadData();

    let requestArray, requestIndex;
    if (requestType === 'assignment') {
      requestArray = data.assignments;
    } else if (requestType === 'project') {
      requestArray = data.projects;
    } else {
      return res.status(400).json({ error: 'Invalid request type' });
    }

    requestIndex = requestArray.findIndex(item => item.id === parseInt(requestId));
    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const request = requestArray[requestIndex];
    const solution = {
      id: Date.now(),
      uploadedBy: req.user.id,
      uploadedByName: data.users.find(u => u.id === req.user.id).name,
      solutionFile: `/uploads/${req.file.filename}`, // Admin uploads solution
      solutionFileName: req.file.originalname,
      notes,
      price: parseFloat(price) || request.budget,
      uploadedAt: new Date().toISOString(),
      status: "completed"
    };

    request.solutions.push(solution);
    request.status = "completed";
    request.completedAt = new Date().toISOString();

    // Send email notification to user
    sendEmail(request.userEmail, `${requestType.charAt(0).toUpperCase() + requestType.slice(1)} Solution Ready!`, `
      <h2>Your ${requestType} Solution is Ready!</h2>
      <p>Great news! Your ${requestType} solution has been completed.</p>
      <p><strong>Title:</strong> ${request.title}</p>
      <p><strong>Subject:</strong> ${request.subject}</p>
      <p><strong>Completed by:</strong> ${solution.uploadedByName}</p>
      <p><strong>Price:</strong> ₦${solution.price}</p>
      <p>You can now download the solution from your dashboard.</p>
    `);

    // Add notification for user
    addNotification(request.userId, 'Solution Ready!', `Your ${requestType} "${request.title}" solution is ready for download`, 'success');

    saveData(data);

    res.json({ 
      message: 'Solution uploaded successfully! User can now download it.', 
      solution 
    });
  } catch (error) {
    res.status(500).json({ error: 'Solution upload failed' });
  }
});

// User downloads solution (Admin-uploaded file)
app.get('/api/download-solution/:requestId/:solutionId', authenticateToken, (req, res) => {
  try {
    const { requestId, solutionId } = req.params;
    const data = loadData();
    
    // Find the request
    let request = data.assignments.find(a => a.id === parseInt(requestId)) || 
                  data.projects.find(p => p.id === parseInt(requestId));
    
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check if user owns the request or is admin/staff
    if (request.userId !== req.user.id && !['admin', 'staff', 'manager'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Find the solution
    const solution = request.solutions.find(s => s.id === parseInt(solutionId));
    if (!solution) {
      return res.status(404).json({ error: 'Solution not found' });
    }

    // Return solution file info for download
    res.json({
      solutionFile: solution.solutionFile,
      solutionFileName: solution.solutionFileName,
      uploadedByName: solution.uploadedByName,
      uploadedAt: solution.uploadedAt
    });
  } catch (error) {
    res.status(500).json({ error: 'Download failed' });
  }
});

// Get requests for admin/staff management
app.get('/api/requests', authenticateToken, requireStaff, (req, res) => {
  const data = loadData();
  const requests = {
    assignments: data.assignments,
    projects: data.projects
  };
  res.json(requests);
});

// Get user's own requests
app.get('/api/user/requests', authenticateToken, (req, res) => {
  const data = loadData();
  const userRequests = {
    assignments: data.assignments.filter(a => a.userId === req.user.id),
    projects: data.projects.filter(p => p.userId === req.user.id)
  };
  res.json(userRequests);
});

// Update request status (Admin/Staff)
app.put('/api/requests/:id/status', authenticateToken, requireStaff, (req, res) => {
  try {
    const { id } = req.params;
    const { status, requestType } = req.body;
    const data = loadData();

    let requestArray;
    if (requestType === 'assignment') {
      requestArray = data.assignments;
    } else if (requestType === 'project') {
      requestArray = data.projects;
    } else {
      return res.status(400).json({ error: 'Invalid request type' });
    }

    const requestIndex = requestArray.findIndex(item => item.id === parseInt(id));
    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const request = requestArray[requestIndex];
    request.status = status;

    // Send status update email to user
    sendEmail(request.userEmail, `${requestType.charAt(0).toUpperCase() + requestType.slice(1)} Status Updated`, `
      <h2>${requestType.charAt(0).toUpperCase() + requestType.slice(1)} Status Update</h2>
      <p>The status of your ${requestType} has been updated.</p>
      <p><strong>Title:</strong> ${request.title}</p>
      <p><strong>New Status:</strong> ${status}</p>
      <p>You can check the progress in your dashboard.</p>
    `);

    // Add notification for user
    addNotification(request.userId, 'Status Updated', `Your ${requestType} "${request.title}" status changed to ${status}`, 'info');

    saveData(data);

    res.json({ 
      message: 'Request status updated successfully!', 
      request: requestArray[requestIndex] 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update request status' });
  }
});

// Update user role (Admin only)
app.put('/api/users/:id/role', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const data = loadData();

    const user = data.users.find(u => u.id === parseInt(id));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.role = role;
    
    // Send role update email
    sendEmail(user.email, 'Account Role Updated', `
      <h2>Your Account Role Has Been Updated</h2>
      <p>Your account role has been changed to: <strong>${role}</strong></p>
      <p>You may need to logout and login again for changes to take effect.</p>
    `);

    // Add notification
    addNotification(user.id, 'Role Updated', `Your account role has been changed to ${role}`, 'info');

    saveData(data);

    res.json({ message: 'User role updated successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user (Admin only)
app.delete('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const data = loadData();

    const userIndex = data.users.findIndex(u => u.id === parseInt(id));
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = data.users[userIndex];
    data.users.splice(userIndex, 1);
    
    // Send account deletion email
    sendEmail(user.email, 'Account Deleted', `
      <h2>Your Account Has Been Deleted</h2>
      <p>Your Ogahuboffice account has been deleted by an administrator.</p>
      <p>If this was a mistake, please contact support.</p>
    `);

    saveData(data);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Serve frontend pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/user-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'user-dashboard.html'));
});

app.get('/staff-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'staff-dashboard.html'));
});

app.get('/manager-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'manager-dashboard.html'));
});

app.get('/cashier-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'cashier-dashboard.html'));
});

// Default route
app.get('*', (req, res) => {
  res.redirect('/login');
});

app.listen(PORT, () => {
  console.log(`🚀 Ogahuboffice server running on http://localhost:${PORT}`);
  console.log(`📧 Email notifications are enabled`);
  initializeData();
});

