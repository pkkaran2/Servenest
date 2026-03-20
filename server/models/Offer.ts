import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

class Offer extends Model {
  public id!: number;
  public title!: string;
  public description!: string;
  public code!: string;
  public discountPercentage!: number;
  public discountAmount!: number;
  public startDate!: Date;
  public endDate!: Date;
  public imageUrl!: string;
  public isActive!: boolean;
  public type!: 'flash' | 'special';
}

Offer.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  code: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  discountPercentage: {
    type: DataTypes.FLOAT,
    allowNull: true,
    field: 'discount_percentage'
  },
  discountAmount: {
    type: DataTypes.FLOAT,
    allowNull: true,
    field: 'discount_amount'
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'start_date'
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'end_date'
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'image_url'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  type: {
    type: DataTypes.ENUM('flash', 'special'),
    defaultValue: 'special'
  }
}, {
  sequelize,
  tableName: 'offers',
  timestamps: true,
  underscored: true,
});

export default Offer;
