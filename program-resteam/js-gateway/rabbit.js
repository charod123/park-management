const amqp = require("amqplib");
const config = require("../configs/app");

const rabbitConfig = {
  hostname: config.rabbitmq_host,
  port: config.rabbitmq_port,
  username: config.rabbitmq_user,
  password: config.rabbitmq_pass,
};

async function connectToRabbitMQ() {
  try {
    const conn = await amqp.connect(rabbitConfig);
    const channel = await conn.createChannel();
    console.log("connecting to RabbitMQ successfully");
    return channel;
  } catch (error) {
    console.error("Error connecting to RabbitMQ:", error);
    process.exit(0);
  }
}

const statusassertQueue = {};
async function publishToQueue(channel, roomName, data, expirationMs = 2000) {
  try {
    const queue = roomName; // Use roomName as the queue name
    if (!statusassertQueue[queue]) {
      await channel.assertQueue(queue, { durable: false });
      statusassertQueue[queue] = true;
    }

    // กำหนด options สำหรับข้อความที่จะส่ง
    const options = {
      expiration: expirationMs.toString(),
      // persistent: true, // ทำให้ข้อความเป็น persistent
    };

    // ส่งข้อความไปยังคิวพร้อม options
    channel.sendToQueue(queue, data, options);
    // console.log(
    //   `Message sent to queue ${queue} with expiration of ${expirationMs}ms`
    // );
    // console.log(roomName);
  } catch (error) {
    console.error("Error sending message to the queue with expiration:", error);
  }
}
async function publishToHeader(channel, roomName, data, expirationMs = 2000) {
  try {
    const queue = roomName; // Use roomName as the queue name
    if (!statusassertQueue[queue]) {
      await channel.assertQueue(queue, { durable: false });
      statusassertQueue[queue] = true;
    }

    // กำหนด options สำหรับข้อความที่จะส่ง
    const options = {
      expiration: expirationMs.toString(),
      // persistent: true, // ทำให้ข้อความเป็น persistent
    };

    // ส่งข้อความไปยังคิวพร้อม options
    channel.sendToQueue(queue, data, options);
    // console.log(
    //   `Message sent to queue ${queue} with expiration of ${expirationMs}ms`
    // );
    // console.log(roomName);
  } catch (error) {
    console.error("Error sending message to the queue with expiration:", error);
  }
}

module.exports = { connectToRabbitMQ, publishToQueue };
