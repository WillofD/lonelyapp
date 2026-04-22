import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  StatusBar, SafeAreaView, Image, Dimensions, ActivityIndicator,
} from 'react-native';
import {
  createAgoraRtcEngine,
  IRtcEngine,
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
  VideoSourceType,
} from 'react-native-agora';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootNavigator';
import { callsApi } from '../../services/api/calls.api';
import { agentsApi } from '../../services/api/agents.api';
import { socketService } from '../../services/socket/SocketService';

type Props = StackScreenProps<RootStackParamList, 'Call'>;

const { width, height } = Dimensions.get('window');
const PINK = '#FF6B9D';
const MAX_FALLBACK_ATTEMPTS = 5;

const CallScreen = ({ route, navigation }: Props) => {
  const {
    callId, channelName, token, agoraAppId,
    callType, agentId, agentName, agentImage,
    chargedAmount, isFirstCall, remainingBalance,
    language, triedAgentIds = [],
  } = route.params;

  const engine = useRef<IRtcEngine | null>(null);
  const [joined, setJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [duration, setDuration] = useState(0);
  const [balance, setBalance] = useState(remainingBalance);
  const [ending, setEnding] = useState(false);
  const [lowBalance, setLowBalance] = useState(false);
  const [rerouting, setRerouting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const localUid = useRef(Math.floor(Math.random() * 1000000));
  // track if agent ever joined — if so, don't auto-route on disconnect
  const agentJoinedRef = useRef(false);
  const reroutingRef = useRef(false);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const cleanupEngine = useCallback(() => {
    timerRef.current && clearInterval(timerRef.current);
    engine.current?.leaveChannel();
    engine.current?.release();
    engine.current = null;
  }, []);

  // Auto-route to the next available agent in the same language
  const rerouteToNextAgent = useCallback(async () => {
    if (reroutingRef.current) return;
    reroutingRef.current = true;
    setRerouting(true);

    const alreadyTried = [...triedAgentIds, agentId];

    if (alreadyTried.length >= MAX_FALLBACK_ATTEMPTS) {
      setRerouting(false);
      reroutingRef.current = false;
      Alert.alert(
        'No Companions Available',
        'All available companions are busy right now. Please try again in a moment.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
      return;
    }

    try {
      const res = await agentsApi.getAvailableAgents({ language });
      const nextAgent = res.agents.find(
        a => a.status === 'active' && !alreadyTried.includes(a.id),
      );

      if (!nextAgent) {
        setRerouting(false);
        reroutingRef.current = false;
        Alert.alert(
          'No Companions Available',
          'All companions in your language are busy. Please try again shortly.',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
        return;
      }

      cleanupEngine();

      const callData = await callsApi.initiateCall(nextAgent.id, callType);
      navigation.replace('Call', {
        callId: callData.callId,
        channelName: callData.channelName,
        token: callData.token,
        agoraAppId: callData.agoraAppId,
        callType,
        agentId: nextAgent.id,
        agentName: nextAgent.name,
        agentImage: nextAgent.profileImage ?? undefined,
        chargedAmount: callData.chargedAmount,
        isFirstCall: callData.isFirstCall,
        remainingBalance: callData.remainingBalance,
        language,
        triedAgentIds: alreadyTried,
      });
    } catch {
      setRerouting(false);
      reroutingRef.current = false;
      Alert.alert('Error', 'Could not connect to next companion. Please try again.');
      navigation.goBack();
    }
  }, [agentId, triedAgentIds, language, callType, cleanupEngine, navigation]);

  const initAgora = useCallback(async () => {
    try {
      engine.current = createAgoraRtcEngine();
      engine.current.initialize({ appId: agoraAppId });

      engine.current.registerEventHandler({
        onJoinChannelSuccess: () => {
          setJoined(true);
          timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
        },
        onUserJoined: (connection, uid) => {
          agentJoinedRef.current = true;
          setRemoteUid(uid);
        },
        onUserOffline: () => setRemoteUid(null),
        onError: (err) => {
          if (!ending) Alert.alert('Call Error', `Agora error: ${err}`);
        },
      });

      if (callType === 'video') {
        engine.current.enableVideo();
        engine.current.startPreview();
      } else {
        engine.current.enableAudio();
        engine.current.setEnableSpeakerphone(true);
      }

      await engine.current.joinChannel(token || '', channelName, localUid.current, {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      });
    } catch (e) {
      Alert.alert('Error', 'Could not connect to call. Please try again.');
      navigation.goBack();
    }
  }, [agoraAppId, callType, channelName, token, ending, navigation]);

  useEffect(() => {
    initAgora();
    return () => {
      timerRef.current && clearInterval(timerRef.current);
      engine.current?.leaveChannel();
      engine.current?.release();
    };
  }, []);

  // Listen for agent rejection — only auto-route if agent never actually joined
  useEffect(() => {
    const unsub = socketService.onCallRejected((data) => {
      if (data.callId !== callId) return;
      if (agentJoinedRef.current) return; // call was live; treat as normal end
      rerouteToNextAgent();
    });
    return unsub;
  }, [callId, rerouteToNextAgent]);

  useEffect(() => {
    if (balance < 10) setLowBalance(true);
    else setLowBalance(false);
  }, [balance]);

  const handleEndCall = async () => {
    if (ending || rerouting) return;
    setEnding(true);
    timerRef.current && clearInterval(timerRef.current);
    try {
      engine.current?.leaveChannel();
      engine.current?.release();
      engine.current = null;
      const result = await callsApi.endCall(callId);
      navigation.replace('PostCallRating', {
        callId,
        agentName,
        agentImage,
        duration,
        totalCharge: result.totalCharge,
        remainingBalance: result.remainingBalance,
      });
    } catch {
      navigation.goBack();
    }
  };

  const toggleMute = () => {
    engine.current?.muteLocalAudioStream(!muted);
    setMuted(m => !m);
  };

  const toggleCamera = () => {
    engine.current?.muteLocalVideoStream(!cameraOff);
    setCameraOff(c => !c);
  };

  const toggleSpeaker = () => {
    engine.current?.setEnableSpeakerphone(!speakerOn);
    setSpeakerOn(s => !s);
  };

  const switchCamera = () => engine.current?.switchCamera();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Rerouting overlay */}
      {rerouting && (
        <View style={styles.rerouteOverlay}>
          <ActivityIndicator size="large" color={PINK} />
          <Text style={styles.rerouteTitle}>Finding next companion...</Text>
          <Text style={styles.rerouteSub}>Connecting you automatically</Text>
        </View>
      )}

      {/* Video background */}
      {!rerouting && callType === 'video' ? (
        <>
          {remoteUid != null ? (
            <RtcSurfaceView
              canvas={{ uid: remoteUid, sourceType: VideoSourceType.VideoSourceRemote }}
              style={styles.remoteVideo}
            />
          ) : (
            <View style={styles.waitingBg}>
              {agentImage
                ? <Image source={{ uri: agentImage }} style={styles.waitingAvatar} />
                : <View style={styles.waitingInitial}><Text style={styles.waitingInitialText}>{agentName.charAt(0)}</Text></View>
              }
              <Text style={styles.waitingText}>Connecting to {agentName}...</Text>
            </View>
          )}

          {joined && !cameraOff && (
            <RtcSurfaceView
              canvas={{ uid: 0, sourceType: VideoSourceType.VideoSourceCamera }}
              style={styles.localVideo}
            />
          )}
        </>
      ) : !rerouting ? (
        <View style={styles.audioBg}>
          {agentImage
            ? <Image source={{ uri: agentImage }} style={styles.audioAvatar} />
            : <View style={styles.audioInitialWrap}><Text style={styles.audioInitialText}>{agentName.charAt(0)}</Text></View>
          }
          <Text style={styles.audioAgentName}>{agentName}</Text>
          <Text style={styles.audioStatus}>{remoteUid != null ? 'Connected' : 'Connecting...'}</Text>
        </View>
      ) : null}

      {!rerouting && (
        <>
          {/* Top overlay */}
          <SafeAreaView style={styles.topOverlay}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.agentNameText}>{agentName}</Text>
                <Text style={styles.timerText}>{formatTime(duration)}</Text>
              </View>
              <View style={styles.balancePill}>
                <Text style={styles.balanceText}>₹{balance.toFixed(2)}</Text>
              </View>
            </View>

            {isFirstCall && duration < 10 && (
              <View style={styles.firstCallBanner}>
                <Text style={styles.firstCallText}>🎉 First call — only ₹1 for 5 minutes!</Text>
              </View>
            )}
          </SafeAreaView>

          {lowBalance && (
            <View style={styles.lowBalanceBar}>
              <Text style={styles.lowBalanceText}>⚠️ Low balance! Add credits to continue calling.</Text>
            </View>
          )}

          {/* Bottom controls */}
          <SafeAreaView style={styles.controls}>
            <View style={styles.controlRow}>
              <TouchableOpacity style={[styles.ctrlBtn, muted && styles.ctrlBtnActive]} onPress={toggleMute}>
                <Text style={styles.ctrlIcon}>{muted ? '🔇' : '🎤'}</Text>
                <Text style={styles.ctrlLabel}>{muted ? 'Unmute' : 'Mute'}</Text>
              </TouchableOpacity>

              {callType === 'video' && (
                <TouchableOpacity style={[styles.ctrlBtn, cameraOff && styles.ctrlBtnActive]} onPress={toggleCamera}>
                  <Text style={styles.ctrlIcon}>{cameraOff ? '📷' : '📹'}</Text>
                  <Text style={styles.ctrlLabel}>{cameraOff ? 'Show' : 'Hide'}</Text>
                </TouchableOpacity>
              )}

              {callType === 'audio' && (
                <TouchableOpacity style={[styles.ctrlBtn, !speakerOn && styles.ctrlBtnActive]} onPress={toggleSpeaker}>
                  <Text style={styles.ctrlIcon}>{speakerOn ? '🔊' : '🔈'}</Text>
                  <Text style={styles.ctrlLabel}>Speaker</Text>
                </TouchableOpacity>
              )}

              {callType === 'video' && (
                <TouchableOpacity style={styles.ctrlBtn} onPress={switchCamera}>
                  <Text style={styles.ctrlIcon}>🔄</Text>
                  <Text style={styles.ctrlLabel}>Flip</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.endBtn} onPress={handleEndCall} disabled={ending}>
                <Text style={styles.endIcon}>📵</Text>
                <Text style={styles.endLabel}>End</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  rerouteOverlay: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#0d0e1c', gap: 16,
  },
  rerouteTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 8 },
  rerouteSub: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },

  remoteVideo: { position: 'absolute', width, height },
  localVideo: {
    position: 'absolute', right: 16, top: 120,
    width: 100, height: 140, borderRadius: 12,
    borderWidth: 2, borderColor: '#fff', overflow: 'hidden',
  },

  waitingBg: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a2e' },
  waitingAvatar: { width: 120, height: 120, borderRadius: 60, marginBottom: 20 },
  waitingInitial: {
    width: 120, height: 120, borderRadius: 60, backgroundColor: PINK,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  waitingInitialText: { fontSize: 48, color: '#fff', fontWeight: 'bold' },
  waitingText: { color: 'rgba(255,255,255,0.7)', fontSize: 16 },

  audioBg: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#1a1a2e',
  },
  audioAvatar: { width: 160, height: 160, borderRadius: 80, marginBottom: 24, borderWidth: 4, borderColor: PINK },
  audioInitialWrap: {
    width: 160, height: 160, borderRadius: 80, backgroundColor: PINK,
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
  },
  audioInitialText: { fontSize: 64, color: '#fff', fontWeight: 'bold' },
  audioAgentName: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  audioStatus: { color: 'rgba(255,255,255,0.6)', fontSize: 16 },

  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  topRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: 20, paddingTop: 8,
  },
  agentNameText: { color: '#fff', fontSize: 18, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },
  timerText: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 2 },
  balancePill: {
    backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 20,
  },
  balanceText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  firstCallBanner: {
    marginHorizontal: 20, marginTop: 8,
    backgroundColor: 'rgba(255,107,157,0.85)', borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  firstCallText: { color: '#fff', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  lowBalanceBar: {
    position: 'absolute', bottom: 140, left: 16, right: 16,
    backgroundColor: 'rgba(239,68,68,0.9)', borderRadius: 10,
    paddingVertical: 10, paddingHorizontal: 16,
  },
  lowBalanceText: { color: '#fff', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  controls: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  controlRow: {
    flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 20,
    backgroundColor: 'rgba(0,0,0,0.6)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  ctrlBtn: {
    alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.15)', minWidth: 64,
  },
  ctrlBtnActive: { backgroundColor: 'rgba(255,255,255,0.35)' },
  ctrlIcon: { fontSize: 26, marginBottom: 4 },
  ctrlLabel: { color: '#fff', fontSize: 11 },
  endBtn: {
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 16, backgroundColor: '#EF4444', minWidth: 72,
  },
  endIcon: { fontSize: 26, marginBottom: 4 },
  endLabel: { color: '#fff', fontSize: 11, fontWeight: '700' },
});

export default CallScreen;
