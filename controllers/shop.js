const Product = require('../models/product');
const Order = require('../models/order');

exports.getProducts = (req, res, next) => {
  Product.find()
    .then(products => {
      res.json({ products });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Fetching products failed' });
    });
};

exports.getProduct = (req, res, next) => {
  const prodId = req.params.productId;
  Product.findById(prodId)
    .then(product => {
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }
      res.json({ product });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Fetching product failed' });
    });
};

exports.getIndex = (req, res, next) => {
  Product.find()
    .then(products => {
      res.json({ products });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Fetching products failed' });
    });
};

exports.getCart = (req, res, next) => {
  req.user
    .populate('cart.items.productId')
    .then(user => {
      const products = user.cart.items;
      res.json({ cartItems: products });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Fetching cart failed' });
    });
};

exports.postCart = (req, res, next) => {
  const prodId = req.body.productId;
  Product.findById(prodId)
    .then(product => {
      return req.user.addToCart(product);
    })
    .then(result => {
      res.json({ message: 'Product added to cart' });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Adding to cart failed' });
    });
};

exports.deleteCartProduct = (req, res, next) => {
  const prodId = req.params.productId;
  req.user
    .deleteItemFromCart(prodId)
    .then(result => {
      res.json({ message: 'Product removed from cart' });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Removing from cart failed' });
    });
};

exports.postOrder = (req, res, next) => {
  req.user
    .populate('cart.items.productId')
    .then(user => {
      const products = user.cart.items.map(i => {
        return { quantity: i.quantity, product: { ...i.productId._doc } };
      });
      const order = new Order({
        user: {
          name: req.user.name,
          userId: req.user._id
        },
        products: products
      });
      return order.save();
    })
    .then(result => {
      req.user.cart = { items: [] };
      return req.user.save();
    })
    .then(() => {
      res.json({ message: 'Order created successfully' });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Creating order failed' });
    });
};

exports.getOrders = (req, res, next) => {
  Order.find({ 'user.userId': req.user._id })
    .then(orders => {
      res.json({ orders });
    })
    .catch(err => {
      console.log(err);
      res.status(500).json({ message: 'Fetching orders failed' });
    });
};
