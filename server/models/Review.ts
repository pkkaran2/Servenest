import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';
import User from './User';
import Product from './Product';
import Order from './Order';

class Review extends Model {
  public id!: number;
  public userId!: number;
  public productId!: number;
  public orderId!: number;
  public rating!: number;
  public comment!: string;
  public suggestion!: string;
}

Review.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id'
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'product_id'
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'order_id'
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 }
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  suggestion: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  sequelize,
  tableName: 'reviews',
  timestamps: true,
  underscored: true,
});

Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Review.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Review.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Product.hasMany(Review, { foreignKey: 'productId', as: 'reviews' });
Order.hasMany(Review, { foreignKey: 'orderId', as: 'reviews' });

export default Review;
