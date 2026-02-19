import React, { useEffect } from "react";
import io from "socket.io-client";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import styles from "../styles/videoComponent.module.css";
import IconButton from "@mui/material/IconButton";
import VideocamIcon from '@mui/icons-material/Videocam'
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare'
import StopScreenShareIcon from '@mui/icons-material/ScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import Badge from "@mui/material/Badge";
import { useNavigate } from "react-router-dom";
import server from "../environment";

const server_url = server;

var connections = {};

const peerConfigConnection = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const RemoteVideo = ({ video, socketIdRef }) => {
  const videoRef = React.useRef(null);

  useEffect(() => {
    if (videoRef.current && video.stream) {
      videoRef.current.srcObject = video.stream;
      console.log(`Setting stream for ${video.socketId}:`, video.stream);
    }
  }, [video.stream]);

  return (
    <div className={styles.videoCard}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={video.socketId === socketIdRef.current?.id}
      />
      <div className={styles.videoLabel}>
        {video.socketId?.slice(0, 8)}...
      </div>
    </div>
  );
};

export default function VideoMeetComponent() {
  var socketRef = React.useRef();
  let socketIdRef = React.useRef();
  let localVideoRef = React.useRef();
  let [videoAvailable, setVideoAvailable] = React.useState(true);
  let [audioAvailable, setAudioAvailable] = React.useState(true);
  let [video, setVideo] = React.useState([]);
  let [audio, setAudio] = React.useState();
  let [screen, setScreen] = React.useState();
  let [showModal, setShowModal] = React.useState(true);
  let [screenAvailable, setScreenAvailable] = React.useState(true);
  let [messages, setMessages] = React.useState([]);
  let [message, setMessage] = React.useState("");
  let [newMessages, setNewMessages] = React.useState(0);
  let [askForUsername, setAskForUsername] = React.useState(true);
  let [username, setUsername] = React.useState("");

  let [videos, setVideos] = React.useState([]);

  // if(isChrome() == false) {

  // }

  const getPerminsions = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      if (videoPermission) {
        setVideoAvailable(true);
      } else {
        setVideoAvailable(false);
      }
      const audioPermission = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      if (audioPermission) {
        setAudioAvailable(true);
      } else {
        setAudioAvailable(false);
      }

      if (navigator.mediaDevices.getDisplayMedia) {
        setScreenAvailable(true);
      } else {
        setScreenAvailable(false);
      }

      if (videoAvailable || audioAvailable) {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoAvailable,
          audio: audioAvailable,
        });

        if (userMediaStream) {
          window.localStream = userMediaStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = userMediaStream;
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getPerminsions();
  }, []);

  let getUserMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }
    window.localStream = stream;
    localVideoRef.current.srcObject = window.localStream;
    for (let id in connections) {
      if (id === socketIdRef.current) continue;
      connections[id].addStream(window.localStream);
      connections[id]
        .createOffer()
        .then((description) => {
          connections[id]
            .setLocalDescription(description)
            .then(() => {
              socketIdRef.current.emit(
                "signal",
                id,
                JSON.stringify({ sdp: connections[id].localDescription }),
              );
            })
            .catch((e) => console.log(e));
        })
        .catch((e) => console.log(e));
    }
    stream.getTracks().forEach((track) => {
      track.onended = () => {
        setVideo(false);
        setAudio(false);
        try {
          let tracks = localVideoRef.current.srcObject.getTracks();
          tracks.forEach((track) => track.stop());
        } catch (e) {
          console.log(e);
        }
        let blackSilence = (...args) =>
          new MediaStream([black(...args), silence()]);
        window.localStream = blackSilence();
        localVideoRef.current.srcObject = window.localStream;

        getUserMedia();
      };
    });
  };
  let silence = () => {
    let ctx = new AudioContext();
    let oscillator = ctx.createOscillator();
    let dst = oscillator.connect(ctx.createMediaStreamDestination());
    oscillator.start();
    ctx.resume();
    return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
  };

  let black = ({ width = 640, height = 480 } = {}) => {
    let canvas = Object.assign(document.createElement("canvas"), {
      width,
      height,
    });
    canvas.getContext("2d").fillRect(0, 0, width, height);
    let stream = canvas.captureStream();
    return Object.assign(stream.getVideoTracks()[0], { enabled: false });
  };

  let getUserMedia = async () => {
    if ((video && videoAvailable) || (audio && audioAvailable)) {
      navigator.mediaDevices
        .getUserMedia({ video: video, audio: audio })
        .then(getUserMediaSuccess)
        .then((stream) => {})
        .catch((error) => {
          console.log(error);
        });
    } else {
      try {
        let tracks = localVideoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      } catch (e) {
        console.log(e);
      }
    }
  };
  useEffect(() => {
    if (video !== undefined && audio !== undefined) {
      getUserMedia();
    }
  }, [video, audio]);

  let gotMessageFromServer = (fromId, message) => {
    var signal = JSON.parse(message);
    if (fromId !== socketIdRef.current) {
      if (signal.sdp) {
        connections[fromId]
          .setRemoteDescription(new RTCSessionDescription(signal.sdp))
          .then(() => {
            if (signal.sdp.type === "offer") {
              connections[fromId]
                .createAnswer()
                .then((description) => {
                  connections[fromId]
                    .setLocalDescription(description)
                    .then(() => {
                      socketIdRef.current.emit(
                        "signal",
                        fromId,
                        JSON.stringify({
                          sdp: connections[fromId].localDescription,
                        }),
                      );
                    })
                    .catch((e) => {
                      console.log(e);
                    });
                })
                .catch((e) => {
                  console.log(e);
                });
            }
          })
          .catch((e) => {
            console.log(e);
          });
      }
      if (signal.ice) {
        connections[fromId]
          .addIceCandidate(new RTCIceCandidate(signal.ice))
          .catch((e) => {
            console.log(e);
          });
      }
    }
  };
 let addMessage = (messageObject) => {
  setMessages(prev => [...prev, messageObject]);

  if(messageObject.socketIdSender !== socketIdRef.current?.id) {
    setNewMessages(prev => prev + 1);
  }
};


  let connectToSocketServer = () => {
    socketRef.current = io(server_url);
    socketRef.current.on("signal", gotMessageFromServer);
    socketRef.current.on("connect", () => {
      socketIdRef.current = socketRef.current;
      socketIdRef.current.emit("join-call", window.location.href);
      socketIdRef.current.on("chat-message", addMessage);
      socketIdRef.current.on("user-left", (id) => {
        setVideos((videos) => videos.filter((video) => video.socketId !== id));
      });
      socketIdRef.current.on("user-joined", (id, clients) => {
        clients.forEach((socketListId) => {
          connections[socketListId] = new RTCPeerConnection(
            peerConfigConnection,
          );
          connections[socketListId].onicecandidate = (event) => {
            if (event.candidate !== null) {
              socketIdRef.current.emit(
                "signal",
                socketListId,
                JSON.stringify({ ice: event.candidate }),
              );
            }
          };
          connections[socketListId].ontrack = (event) => {
            setVideos((videos) => {
              const videoExists = videos.find(
                (video) => video.socketId === socketListId,
              );
              if (videoExists) {
                return videos.map((video) =>
                  video.socketId === socketListId
                    ? { ...video, stream: event.streams[0] }
                    : video,
                );
              } else {
                return [
                  ...videos,
                  {
                    socketId: socketListId,
                    stream: event.streams[0],
                  },
                ];
              }
            });
          };
          if (window.localStream !== undefined && window.localStream !== null) {
            connections[socketListId].addStream(window.localStream);
          } else {
            //TODO BlackSilence
            let blackSilence = (...args) =>
              new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            connections[socketListId].addStream(window.localStream);
          }
        });
        if (id === socketIdRef.current.id) {
          for (let id2 in connections) {
            if (id2 === socketIdRef.current.id) continue;

            try {
              connections[id2].addStream(window.localStream);
            } catch (e) {}
            connections[id2].createOffer().then((description) => {
              connections[id2]
                .setLocalDescription(description)
                .then(() => {
                  socketIdRef.current.emit(
                    "signal",
                    id2,
                    JSON.stringify({ sdp: connections[id2].localDescription }),
                  );
                })
                .catch((e) => console.log(e));
            });
          }
        }
      });
    });
  };

  let routeTo = useNavigate();

  const connect = () => {
    console.log("Connect button clicked");
    setAskForUsername(false);
    getMedia();
  };

  let sendMessage = () => {
    if(message.trim() === "") return;
    socketRef.current.emit("chat-message", message, username)
    setMessage("")
  }

  let handleEndCall = () => {
    try {
      let tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach(track=>track.stop())
    } catch (e) {
      console.log(e);
    }
    routeTo("/home")
  }

  let handleVideo = () => {
    setVideo(!video)
  }
  let handleAudio = () => {
    setAudio(!audio)
  }
  let getDisplayMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach(track => track.stop())
    } catch (e) {
      console.log(e);
    }
    window.localStream = stream
    localVideoRef.current.srcObject = stream;

    for(let id in connections) {
      if(id === socketIdRef.current) continue;
      connections[id].addStream(window.localStream)
      connections[id].createOffer().then((description)=>[
        connections[id].setLocalDescription(description)
        .then(()=>{
          socketRef.current.emit("signal", id, JSON.stringify({"sdp": connections[id].localDescription}))
        })
        .catch(e => console.log(e)
        )
      ])
    }

    stream.getTracks().forEach((track) => {
      track.onended = () => {
        setScreen(false)
        try {
          let tracks = localVideoRef.current.srcObject.getTracks();
          tracks.forEach((track) => track.stop());
        } catch (e) {
          console.log(e);
        }
        let blackSilence = (...args) =>
          new MediaStream([black(...args), silence()]);
        window.localStream = blackSilence();
        localVideoRef.current.srcObject = window.localStream;
      };
    });
  }
  let getDisplayMedia = () => {
    if(screen) {
      if(navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia({video:true, audio:true})
        .then(getDisplayMediaSuccess)
        .then((stream)=>{})
        .catch((e) => console.log(e))
      }
    }
  }
  useEffect(() => {
    if(screen !== undefined) {
      getDisplayMedia();
    }
  }, [screen])
  let handleScreen = () => {
    setScreen(!screen)
  }

  let getMedia = async (type) => {
    setVideo(videoAvailable);
    setAudio(audioAvailable);
    connectToSocketServer();
  };

  return (
    <div>
      {askForUsername === true ? (
        <div className={styles.lobbyContainer}>
          <h2 className={styles.lobbyTitle}>Ready to join?</h2>
          <div className={styles.lobbyPreview}>
            <video ref={localVideoRef} autoPlay muted></video>
          </div>
          <div className={styles.lobbyInput}>
            <TextField
              id="outlined-basic"
              label="Your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              variant="outlined"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: 'white',
                  '& fieldset': { borderColor: '#5f6368' },
                  '&:hover fieldset': { borderColor: '#8ab4f8' },
                  '&.Mui-focused fieldset': { borderColor: '#8ab4f8' },
                },
                '& .MuiInputLabel-root': { color: '#9aa0a6' },
                '& .MuiInputLabel-root.Mui-focused': { color: '#8ab4f8' },
                width: '300px',
              }}
            />
          </div>
          <Button className={styles.lobbyBtn} variant="contained" onClick={connect}>
            Join now
          </Button>
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          {/* Chat Panel */}
          {showModal && (
            <div className={styles.chatRoom}>
              <div className={styles.chatContainer}>
                <div className={styles.chatHeader}>
                  <h2>In-call messages</h2>
                </div>
                <div className={styles.chattingDisplay}>
                  {messages.length === 0 ? (
                    <p style={{ color: '#9aa0a6', fontSize: '14px' }}>
                      Messages can only be seen by people in the call and are deleted when the call ends.
                    </p>
                  ) : (
                    messages.map((item, index) => (
                      <div className={styles.messageItem} key={index}>
                        <p className={styles.messageSender}>{item.sender}</p>
                        <p className={styles.messageText}>{item.data}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className={styles.chattingArea}>
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Send a message"
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  />
                  <Button variant="contained" onClick={sendMessage} size="small">
                    Send
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Video Grid */}
          <div className={`${styles.videoGrid} ${videos.length === 0 ? styles.single : videos.length === 1 ? styles.two : ''}`}>
            {/* Local Video */}
            <div className={styles.videoCard}>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                style={{ transform: 'scaleX(-1)' }}
              />
              <div className={styles.videoLabel}>You ({username})</div>
            </div>

            {/* Remote Videos */}
            {videos.map((video) => (
              <RemoteVideo key={video.socketId} video={video} socketIdRef={socketIdRef} />
            ))}
          </div>

          {/* Control Bar */}
          <div className={styles.buttonContainer}>
            <IconButton onClick={handleAudio} className={styles.controlBtn} style={{ color: 'white', background: audio ? 'rgba(255,255,255,0.1)' : '#ea4335' }}>
              {audio === true ? <MicIcon /> : <MicOffIcon />}
            </IconButton>
            <IconButton onClick={handleVideo} className={styles.controlBtn} style={{ color: 'white', background: video ? 'rgba(255,255,255,0.1)' : '#ea4335' }}>
              {video === true ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>
            {screenAvailable === true && (
              <IconButton onClick={handleScreen} className={styles.controlBtn} style={{ color: 'white', background: screen ? '#8ab4f8' : 'rgba(255,255,255,0.1)' }}>
                {screen === true ? <StopScreenShareIcon /> : <ScreenShareIcon />}
              </IconButton>
            )}
            <IconButton onClick={handleEndCall} className={`${styles.controlBtn} ${styles.endCallBtn}`}>
              <CallEndIcon style={{ color: 'white' }} />
            </IconButton>
            <Badge badgeContent={newMessages} max={999} color="error">
              <IconButton onClick={() => { setShowModal(!showModal); setNewMessages(0); }} className={styles.controlBtn} style={{ color: showModal ? '#8ab4f8' : 'white' }}>
                <ChatIcon />
              </IconButton>
            </Badge>
          </div>
        </div>
      )}
    </div>
  );
}