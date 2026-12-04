import dns from 'dns';
import mongoose from 'mongoose';

const isSrvDnsRefusal = (err) =>
  err?.syscall === 'querySrv' && err?.code === 'ECONNREFUSED';

const configureMongoSrvDnsFallback = () => {
  const servers = process.env.MONGO_DNS_SERVERS
    ?.split(',')
    .map((server) => server.trim())
    .filter(Boolean);

  dns.setServers(servers?.length ? servers : ['1.1.1.1', '8.8.8.8']);
};

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined. Copy .env.example to .env and set it.');
  }

  mongoose.set('strictQuery', true);

  let conn;

  try {
    conn = await mongoose.connect(process.env.MONGO_URI);
  } catch (err) {
    if (!process.env.MONGO_URI.startsWith('mongodb+srv://') || !isSrvDnsRefusal(err)) {
      throw err;
    }

    console.warn('MongoDB SRV DNS lookup was refused. Retrying with explicit DNS servers.');
    configureMongoSrvDnsFallback();
    conn = await mongoose.connect(process.env.MONGO_URI);
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
