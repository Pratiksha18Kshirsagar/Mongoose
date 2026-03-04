const path = require('path');

const express = require('express');
const mongoose = require('mongoose');

const User = require('./models/user');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');

// Attach user to every request
app.use((req, res, next) => {
  User.findOne()
    .then(user => {
      req.user = user;
      next();
    })
    .catch(err => console.log(err));
});

app.use('/admin', adminRoutes);
app.use(shopRoutes);

// Serve index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 for API routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

mongoose
  .connect(
    'mongodb+srv://kshirsagarpratiksha1820_db_user:XBVwP1E2AIssiPSj@cluster0.rwfdn5b.mongodb.net/shop2?retryWrites=true&appName=Cluster0'
  )
  .then(result => {
    User.findOne().then(user => {
      if (!user) {
        const user = new User({
          name: 'Pratiksha',
          email: 'pratiksha@test.com',
          cart: {
            items: []
          }
        });
        user.save();
      }
    });
    app.listen(3000, () => {
      console.log('Server running on http://localhost:3000');
    });
  })
  .catch(err => {
    console.log(err);
  });
