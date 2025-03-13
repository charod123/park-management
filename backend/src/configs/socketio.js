// socketio.js
const socketIo = require('socket.io');
const amqp = require('amqplib');
const NotifyTransaction = require('../services/notifyTransaction/notifyTransaction.service');
const {
    getListBlackboxString
} = require('../controllers/ultimate/manage/manage.dataTruck.controller');
const ultimateHelper = require('../helpers/ultimate/ultimate.helper');
const config = require('../configs/app');
const jwt = require('jsonwebtoken');

module.exports = (server) => {
    const io = socketIo(server, {
        cors: {
            origin: config.allowed_origins, // กำหนด Origin ที่ยอมรับ requests
            methods: ['GET', 'POST'] // กำหนด methods ที่ยอมรับ
        }
    });

    // Array to store socketIDs
    const connectedSockets = new Map();

    // เพิ่มข้อมูลใน Map โดยตรวจสอบว่า Key นั้นมีอยู่แล้วหรือไม่
    const addDataToMap = (key, value) => {
        if (!connectedSockets.has(key)) {
            connectedSockets.set(key, value);
            console.log(`Added: Key=${key}, Value=${value}`);
        } else {
            console.log(`Key ${key} already exists. Skipped.`);
        }
    };

    // เชื่อมต่อกับ AMQP server
    const connectToAMQP = async () => {
        const connection = await amqp.connect(config.amqp);
        const channel = await connection.createChannel();
        const queueName = 'ownerQueue';
        await channel.assertQueue(queueName, { durable: false });

        // รับข้อมูลจาก AMQP
        channel.consume(queueName, async (msg) => {
            if (msg !== null) {
                const messageContent = JSON.parse(msg.content.toString());
                // console.log(`Received message from AMQP:`);

                // กระจายข้อมูลไปทุก client ที่เชื่อมต่อ
                // แปลง Set เป็น Array (ถ้าจำเป็น)
                const uniqueSocketArray = [...connectedSockets];
                // console.log(uniqueSocketArray)
                if (uniqueSocketArray.length > 0) {
                    // console.log(messageContent);
                    let chkACK = false;
                    for (const [index, val] of uniqueSocketArray.entries()) {
                        try {
                            const setKey = val[0];
                            const setData = val[1];

                            const notiDBU = messageContent.dbu_truck;
                            const userDBU = setData.decoded.owner_id;

                            // แยก dbu_20002 ด้วย _ โดยใช้ split()
                            const splitNotiDBU = notiDBU.split('_');
                            const splitUserDBU = userDBU.split('-');

                            const ownerNoti = splitNotiDBU[1];
                            const ownerUser = splitUserDBU[1];

                            if (ownerNoti == ownerUser) {
                                // console.log(messageContent)
                                // console.log(messageContent.truck_box_id)
                                // console.log(messageContent.r_time)
                                setData.body.blackbox_id = messageContent.truck_box_id;
                                setData.body.filter = {
                                    r_time: messageContent.r_time
                                };
                                // Uncomment the following lines if NotifyTransaction.notificationByUser is an asynchronous function
                                const getDataNotifyUser =
                                    await NotifyTransaction.getNotificationByCondition(setData);
                                // console.log(setData)
                                // console.log(Object.keys(getDataNotifyUser).length);
                                const isEmpty = Object.keys(getDataNotifyUser.data).length > 0;
                                if (isEmpty) {
                                    const response = {
                                        data: [getDataNotifyUser.data]
                                    };
                                    // console.log(response);
                                    io.emit(setKey, response);
                                    if (!chkACK) {
                                        channel.ack(msg);
                                        chkACK = true;
                                    }
                                    // console.log('chkACK', chkACK);
                                } else {
                                    console.log('ไม่มีแจ้งเตือน User นี้');
                                    // console.log(messageContent);
                                }
                            }
                            // }
                        } catch (error) {
                            console.error(
                                'Error in NotifyTransaction.notificationByUser:',
                                error
                            );
                        }
                    }
                }
            }
        });
    };

    io.on('connection', (socket) => {
        console.log('A user connected: ' + socket.id);

        // ส่งข้อมูลที่เคยรับมาจาก AMQP ไปยัง client ที่เชื่อมต่อใหม่
        socket.on('fristConnect', async (data) => {
            // ทำตามต้องการกับข้อมูลที่เคยรับมาจาก AMQP
            // ...
            try {
                const userDecoded = {};
                jwt.verify(
                    data.header.token,
                    config.access_token_secret,
                    async (err, decoded) => {
                        if (err) {
                            console.error(err);
                        } else {
                            // console.log(decoded)
                            userDecoded.decoded = decoded;
                        }
                    }
                );
                // // console.log(userDecode)
                // const checkConnection = await ultimateHelper.checkConnection(
                //     userDecoded.decoded
                // );

                // // const sequelizeData = checkConnection.sequelizeData;
                // const sequelizeMaster = checkConnection.sequelizeMaster;
                // const checkPermission = await ultimateHelper.checkPermission(
                //     {
                //         main_data: 'P01001', // ข้อมูลรถ
                //         id_group_priority: 'P01010', // สิทธิ์การมองเห็นรถ(ตามกลุ่ม)
                //         id_owner_priority: 'P01002' // สิทธิ์การมองเห็นรถ(สิทธิ์บริษัท)
                //     },
                //     userDecoded.decoded,
                //     sequelizeMaster
                // );
                // let getBlackbox = [];
                // if (checkPermission.priority == 'Owner') {
                // } else {
                //     getBlackbox = await getListBlackboxString(
                //         checkPermission.priority,
                //         sequelizeMaster,
                //         userDecoded.decoded
                //     );
                // }

                // data.type = checkPermission.priority;
                // data.blackbox_list = getBlackbox;
                data.decoded = userDecoded.decoded;

                // console.log(userDecoded);
                const setSocketID =
                    userDecoded.decoded.user_id + '|' + userDecoded.decoded.owner_id;
                // Add the socketID to the array
                const socketToAdd = setSocketID;
                addDataToMap(socketToAdd, data);

                if (config.amqp_io === 'ON') {
                    // ทำการเชื่อมต่อกับ AMQP
                    connectToAMQP();
                }
            } catch (error) {
                console.error('Error processing notify event:', error);
            }
        });

        // Example: Broadcast a message to all connected clients
        socket.on('notify', async (data) => {
            try {
                const getDataNotifyUser = await NotifyTransaction.notificationByUser(data);
                io.to(socket.id).emit('notify', getDataNotifyUser);
            } catch (error) {
                console.error('Error processing notify event:', error);
            }
        });

        // Example: Handle disconnect
        socket.on('disconnect', () => {
            console.log('User disconnected');
        });
    });

    return io;
};
