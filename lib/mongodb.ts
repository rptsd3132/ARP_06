import mongoose from 'mongoose';

// Connection string. SECURITY: this fallback contains real credentials and should be
// removed; set MONGODB_URI in .env.local (git-ignored) and rotate the DB password.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://rptsdilhara_db_user:Dilhara%403132@cluster0.19smzyr.mongodb.net/arp06?retryWrites=true&w=majority';

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

/**
 * Cached connection state, stored on `global` so it survives Next.js hot
 * reloads in development (module state is reset on each reload, which would
 * otherwise open a new connection every time).
 */
/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface GlobalMongoose {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

/* eslint-disable no-var */
declare global {
    var mongoose: GlobalMongoose;
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Returns a shared Mongoose connection, creating it on first call.
 * Concurrent callers share the same in-flight promise; if connecting fails
 * the promise is cleared so the next call can retry.
 */
async function dbConnect() {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false, // fail fast instead of queueing queries while disconnected
        };

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}

export default dbConnect;
