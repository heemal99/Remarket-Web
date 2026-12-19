import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const { email, password, fullName, phone, city } = createUserDto;

    // 1. Check if email already exists
    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create & save user
    const createdUser = await this.userModel.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      city,
    });

    // 4. Omit password from response
    const userObject = createdUser.toObject();
    const { password: _, ...safeUser } = userObject;

    return {
      message: 'User registered successfully',
      user: safeUser,
    };
  }

  async findAll() {
    return this.userModel.find().exec(); // password is excluded by select: false
  }
}