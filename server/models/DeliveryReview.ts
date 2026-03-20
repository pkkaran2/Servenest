import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';
import User from './User';
import Order from './Order';

class DeliveryReview extends Model {
  public id!: number;
  public userId!: number;
  public deliveryPartnerId!: number;
  public orderId!: number;
  public rating!: number;
  public comment!: string;
}

DeliveryReview.init({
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
  deliveryPartnerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'delivery_partner_id'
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
  }
}, {
  sequelize,
  tableName: 'delivery_reviews',
  timestamps: true,
  underscored: true,
});

DeliveryReview.belongsTo(User, { foreignKey: 'userId', as: 'user' });
DeliveryReview.belongsTo(User, { foreignKey: 'deliveryPartnerId', as: 'deliveryPartner' });
DeliveryReview.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Order.hasOne(DeliveryReview, { foreignKey: 'orderId', as: 'deliveryReview' });

export default DeliveryReview;
