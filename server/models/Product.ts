import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db';

class Product extends Model {
  public id!: number;
  public name!: string;
  public price!: number;
  public image!: string;
  public images!: string[]; // Array of image URLs
  public category!: string;
  public description!: string;
  public isAvailable!: boolean;
  public metaTitle!: string;
  public metaDescription!: string;
  public impressions!: number;
  public averageRating!: number;
  public reviewCount!: number;
  public salesCount!: number;
}

Product.init({
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  images: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_available'
  },
  metaTitle: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  metaDescription: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  impressions: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  averageRating: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  reviewCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  salesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'sales_count'
  }
}, {
  sequelize,
  tableName: 'products',
  timestamps: true,
  underscored: true,
});

export default Product;
