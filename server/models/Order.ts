import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';
import User from './User';

class Order extends Model {
  public id!: number;
  public userId!: number;
  public totalAmount!: number;
  public status!: 'pending' | 'accepted' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  public paymentMethod!: 'razorpay' | 'cod' | 'upi' | 'card' | 'netbanking';
  public paymentStatus!: 'pending' | 'completed' | 'failed';
  public deliveryPartnerId!: number | null;
  public address!: string;
  public lat!: number | null;
  public lng!: number | null;
  public gstAmount!: number;
  public otherFees!: number;
  public deliveryFee!: number;
  public subtotal!: number;
  public distance!: number | null;
  public customer?: User;
  public createdAt!: Date;
  public updatedAt!: Date;
}

Order.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: User, key: 'id' },
    field: 'user_id'
  },
  totalAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    field: 'total_amount'
  },
  subtotal: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0
  },
  gstAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
    field: 'gst_amount'
  },
  otherFees: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
    field: 'other_fees'
  },
  deliveryFee: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
    field: 'delivery_fee'
  },
  distance: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'),
    defaultValue: 'pending',
  },
  paymentMethod: {
    type: DataTypes.ENUM('razorpay', 'cod', 'upi', 'card', 'netbanking'),
    allowNull: false,
    field: 'payment_method'
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'completed', 'failed'),
    defaultValue: 'pending',
    field: 'payment_status'
  },
  deliveryPartnerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: User, key: 'id' },
    field: 'delivery_partner_id'
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  lat: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  lng: {
    type: DataTypes.FLOAT,
    allowNull: true,
  }
}, {
  sequelize,
  tableName: 'orders',
  timestamps: true,
  underscored: true,
});

Order.belongsTo(User, { as: 'customer', foreignKey: 'userId' });
Order.belongsTo(User, { as: 'deliveryPartner', foreignKey: 'deliveryPartnerId' });

export default Order;
