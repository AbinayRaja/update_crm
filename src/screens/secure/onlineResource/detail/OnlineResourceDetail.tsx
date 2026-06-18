import {Button, Container, Root, Text, View} from 'native-base';
import React, {useEffect, useState} from 'react';
import {connect} from 'react-redux';
import {GiftedChat} from 'react-native-gifted-chat';
import {ActivityIndicator, BackHandler, Image, Modal, ScrollView, TextInput, ToastAndroid, TouchableOpacity} from 'react-native';
import {Color} from '../../../../styles';
import styles from '../.././home/chat/StyleSheet';
import EvilIcon from 'react-native-vector-icons/EvilIcons';
import {
  RenderAudio,
  renderBubble,
} from '../../../../components/Chat/RenderBubble';
import RenderVideo from '../../../../components/Chat/RenderVideo';
import renderCustomView from '../../../../components/Chat/RenderCustomView';
import {
  ADMIN_ICON_URL,
  PROFESSOR_ICON_URL,
} from '../../../../constants/constant';
import ImageViewer from 'react-native-image-zoom-viewer';
import ComponentIds from '../../../../constants/componentIds';
import AlertMessage from '../../../../components/AlertMessage';
import { Navigation } from 'react-native-navigation';
import { http } from '../../../../lib/http';
import Ionicons from 'react-native-vector-icons/MaterialCommunityIcons';
import { postfollowup, sendingComment } from '../../home/chat/Chat.action';
import moment from 'moment';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/AntDesign';


const OnlineResourceDetailPage = (props: any) => {
  const {OnlineResourceDetail} = props;
  const [iscomment,setIscomments] = useState(false)
  const [isfollowup,setIsfollowup] = useState(false)
  const [comments,setComments] = useState<any>(OnlineResourceDetail.cro_comments)
  const [messages, setMessages] = useState([...OnlineResourceDetail.messages]);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [imageUrl, setImageUrl] = useState([]);
  const bottomRef: any = React.createRef();
  const [modalVisible1, setModalVisible1] = useState(false);
  const [inputValue, setInputValue] = useState<any>("");
  const [date, setDate] = useState<any>('')
  const [open, setOpen] = useState(false)
  const [selected,setSelected] = useState<any>();

  const ResourceComplete = () => {
    completeResource(props.OnlineResourceDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.onlineResourceList);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  const completeResource = (conversationId: any) => {
    return new Promise((resolve, reject) => {
      http
        .put(`v1/conversations/${conversationId}/complete`)
        .then((response: any) => {
          if (response) {
            resolve('Conversation completed sucessfully');
          }
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
  };

  // karthi

  const closeResource = () => {
    resourceClose(props.OnlineResourceDetail.id)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.onlineResourceList);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };
   
  // karthi

  const resourceClose = (Id: any) => {
    return new Promise((resolve, reject) => {
      http
        .put(`/v1/conversations/${Id}/close`)
        .then((response: any) => {
          if (response) {
            resolve('Resource closed sucessfully');
          }
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
  };
  // karthi


      const generalOptions = [
        {
          id: ComponentIds.closeResource,
          text: 'Close Resource',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.caseCompleted,
          text: 'Complete Resource',
          color: Color.darkColor,
          showAsAction: 'never',
        },
      //   {
      //     id:ComponentIds.CommentType,
      //     text: 'Add Comment',
      //     color: Color.darkColor,
      //     showAsAction: 'never',
      //  }
      ];
      if(props.OnlineResourceDetail.message_type === 'Online Resource Completed' && props.OnlineResourceDetail.message_type !== 'Case Closed' && props.authData.data.role === 'Admin'){
      Navigation.mergeOptions(props.componentId, {
        topBar: {
          rightButtons: generalOptions,
        },
      });
    }else{
      const croOptions = [
        {
          id: ComponentIds.closeResource,
          text: 'Close Resource',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.caseCompleted,
          text: 'Complete Resource',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id:ComponentIds.CommentType,
          text: 'Add Comment',
          color: Color.darkColor,
          showAsAction: 'never',
       }
      ];
      Navigation.mergeOptions(props.componentId, {
        topBar: {
          rightButtons: croOptions,
        },
      });
    }

      useEffect(() => {

        const backAction = () => {
          Navigation.popTo(ComponentIds.onlineResourceList);
          return true;
        };
      
    
        const listener = {
          componentDidAppear: () => {
            BackHandler.addEventListener("hardwareBackPress", backAction);
          },
          componentDidDisappear: () => {
            BackHandler.removeEventListener("hardwareBackPress", backAction);
          }
        };
    
        const unsubscribe = Navigation.events().registerComponentListener(listener, props.componentId);

        const navigationButtonEventListener = Navigation.events().registerNavigationButtonPressedListener(
          ({buttonId}) => {
            switch (buttonId) {
              case ComponentIds.closeResource:
                if (props.OnlineResourceDetail.message_type === 'Online Resource Completed') {
                  ToastAndroid.show('Online Resource Completed', ToastAndroid.BOTTOM);
                } else if(props.OnlineResourceDetail.message_type !== 'Online Resource Completed') {
                  AlertMessage({
                    title: 'Resource close',
                    message: 'Do you want to close this Online Resource?',
                    onPress: () => closeResource(),
                  });
                }
                break;

                case ComponentIds.caseCompleted:
                  if (props.OnlineResourceDetail.message_type === 'Online Resource Completed') {
                    ToastAndroid.show('Online Resource Completed', ToastAndroid.BOTTOM);
                  } else if(props.OnlineResourceDetail.message_type !== 'Online Resource Completed') {
                    AlertMessage({
                      title: 'Resource Complete',
                      message: 'Do you want to Complete this Online Resource?',
                      onPress: () => ResourceComplete(),
                    });
                  }
                  break;

                  case ComponentIds.CommentType:
                    setModalVisible1(true);
                    break;
            }
          },
        );
        return () => {
          navigationButtonEventListener.remove();
          unsubscribe.remove()
        };
      }, [])
      
     













  const loaderVisible = () => {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Color.primaryLoader} />
      </View>
    );
  };
  const renderAudio = (audioProps: any) => {
    return (
      <RenderAudio {...audioProps} mobileNo={OnlineResourceDetail.mobile_no} />
    );
  };
  const inputToolbar = () => {
    return null;
  };

  const scrollToBottom = () => {
    bottomRef.current.scrollToBottom();
  };

  const scrollToBottomComponent = () => {
    return (
      <TouchableOpacity
        style={styles.bottomComponentContainer}
        onPress={scrollToBottom}>
        <EvilIcon name="chevron-down" size={36} color={Color.secondaryLoader} />
      </TouchableOpacity>
    );
  };

  const renderMessageImage = (data: any) => {
    const images = [
      {
        url: data.currentMessage.image,
      },
    ];

    return (
      <TouchableOpacity onPress={openImageViewer.bind(props, images)}>
        <Image
          source={{uri: data.currentMessage.image}}
          style={styles.imageStyle}
        />
      </TouchableOpacity>
    );
  };

  const openImageViewer = (image: any) => {
    setShowImageViewer(true);
    setImageUrl(image);
  };

  const closeImageViewer = () => {
    setShowImageViewer(false);
  };

  const closeComment = () => {
    setModalVisible1(false)
    setInputValue("")
    setDate('');
      setSelected('')
      setIsfollowup(false);
    setIscomments(false);
  }

  const backToviewcomments = () => {
    setInputValue("");
    setDate('');
    setSelected('');
    setIsfollowup(false);
    setIscomments(false);
  }

  const sendComment = () => {
    if(inputValue !== ''){
    sendingComment(props.OnlineResourceDetail.id,inputValue)
    .then((response: any) => {
      ToastAndroid.show("Comment Sent Successfully", ToastAndroid.BOTTOM);
      setComments(response?.cro_comments);
      setInputValue("");
      setIsfollowup(false);
    setIscomments(false);
      // if(date !== ''){
      // postfollowup(props.OnlineResourceDetail.user_id,date,props.authData.data.id).then((res:any)=>{
      //   setDate('');
      //   setSelected('')
      // }
    })
    .catch((error: string) => {
      ToastAndroid.show("Unable to sent comment", ToastAndroid.BOTTOM);
      setModalVisible1(false)
      setIsfollowup(false);
    setIscomments(false);
    });
  }else if(date !== ''){
    postfollowup(props.OnlineResourceDetail.user_id,date,props.authData.data.id).then((res:any)=>{
      setDate('');
      setSelected('')
      setIsfollowup(false);
    setIscomments(false);
      ToastAndroid.show("Followup time added Successfully", ToastAndroid.BOTTOM);
    }).catch((err)=>{
        setDate('');
        setSelected('');
        setIsfollowup(false);
        setIscomments(false);
      })
  }
  else{
    ToastAndroid.show("Field Can't be empty", ToastAndroid.BOTTOM);
  }
  }

  return (
    <Root>
      <Container>
        <GiftedChat
          renderMessageImage={renderMessageImage}
          renderLoading={loaderVisible}
          messages={messages}
          renderBubble={renderBubble}
          renderMessageAudio={renderAudio}
          renderMessageVideo={RenderVideo}
          renderCustomView={renderCustomView}
          renderInputToolbar={inputToolbar}
          user={{
            _id: props.authData.data.id,
            name: props.authData.data.role,
            avatar:
              props.authData.data.role === 'Admin'
                ? ADMIN_ICON_URL
                : PROFESSOR_ICON_URL,
          }}
          inverted={false}
          ref={bottomRef}
          scrollToBottom={true}
          scrollToBottomComponent={scrollToBottomComponent}
          showAvatarForEveryMessage={true}
          minInputToolbarHeight={2}
          useNativeDriver={true}
        />
      </Container>
      <Modal
        visible={showImageViewer}
        transparent={true}
        onRequestClose={closeImageViewer}>
        <ImageViewer imageUrls={imageUrl} useNativeDriver={true} />
      </Modal>

      <Modal animationType="fade" transparent={true} visible={modalVisible1}>
      <View style={styles.centeredView1}>
          <View style={styles.modalView1}>
          {!iscomment && !isfollowup && <>
            <View  style={{display:'flex',marginTop:10,justifyContent:'flex-start',alignItems:'flex-start',width:'100%'}}>
            <Text style={{fontSize:18,fontWeight:'700'}} >Comments</Text>
            </View>
          <View style={{display:'flex',backgroundColor:'#f2f2f2',width:'100%',flexDirection:'column',justifyContent:'center',alignItems:'center',borderRadius:20,marginTop:10,height:180}}>
          <ScrollView style={{width:'100%'}}>
            <View style={{padding:15}}>
                 <Text style={styles.textwhite}>{comments}</Text>
                 </View>
              </ScrollView>
          </View>
          </>}
          {!iscomment && !isfollowup &&  <>
            <View style={{display:'flex',flexDirection:'row',justifyContent:'space-between',width:'100%'}}>
          <TouchableOpacity onPress={()=>{setIscomments(!iscomment)}} style={{padding:5,flexDirection:'row',marginTop:15}}><Text style={{color:'blue'}}>Add Comment</Text></TouchableOpacity>
          <TouchableOpacity style={{padding:5,flexDirection:'row',marginTop:15}} onPress={()=>{setIsfollowup(!isfollowup)}}><Text style={{color:'blue'}}>Add Followup</Text></TouchableOpacity>
          </View>
          </>}
          {(iscomment || isfollowup) && <>
          <TouchableOpacity style={{display:'flex',flexDirection:'row',justifyContent:'center',alignItems:'center'}} onPress={()=>backToviewcomments()}>
            <EvilIcon name="chevron-left" color="black" size={25}/>
            <Text style={{color:'blue'}}>back</Text></TouchableOpacity>
          </>}
          {iscomment &&<>
          <View  style={{display:'flex',width:'100%',flexDirection:'column',justifyContent:'flex-start',alignItems:'flex-start',marginTop:10}}>
          <Text style={{fontSize:18,fontWeight:'700'}}>Add Comment</Text>
          </View>
          <View  style={{display:'flex',backgroundColor:'#f2f2f2',width:'100%',flexDirection:'column',borderRadius:10,justifyContent:'center',alignItems:'center',marginTop:10}}>
          <TextInput placeholder="Enter something..."
                                   value={inputValue} style={{backgroundColor:'#f2f2f2',width:'100%',borderRadius:10}}
                                   onChangeText={(value) => setInputValue(value)} />
          </View>
          </>}
          {isfollowup && <>
          <View  style={{display:'flex',width:'100%',flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
            <View style={{display:'flex',flexDirection:'row',alignItems:'center'}}>
          <Text style={{fontSize:18,fontWeight:'700',marginRight:12}}>Remind me</Text>
          <View  style={{display:'flex',flexDirection:'row',justifyContent:'flex-start',alignItems:'center'}}>
          <Icon name="clockcircle" color='black' size={15} />
          <Text style={{fontSize:18,marginLeft:6}}>When?</Text>
          </View>
          </View>
          <View>
          <TouchableOpacity onPress={()=>{setDate(''); setSelected(''); setOpen(false)}} style={{display:'flex',flexDirection:'row',justifyContent:'flex-start'}}>
              <Text style={{padding:5,paddingLeft:10,paddingRight:10,borderRadius:10,color:'red'}}>Reset</Text>
          </TouchableOpacity>
          </View>
          </View>
          {!open &&
          <>
          <View style={{display:'flex',width:'100%',flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
            <TouchableOpacity onPress={()=>{setDate(moment(new Date).add(15, 'm').toDate()); setSelected('15m')}}>
              <Text style={selected === '15m' ? {backgroundColor:'#f2f2f2',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10} : {backgroundColor:'lightgrey',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10}}>15 mins</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={()=>{setDate(moment(new Date).add(30, 'm').toDate()); setSelected('30m')}}>
              <Text style={selected === '30m' ? {backgroundColor:'#f2f2f2',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10} : {backgroundColor:'lightgrey',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10}}>30 mins</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={()=>{setDate(moment(new Date).add(1, 'h').toDate()); setSelected('1h')}}>
              <Text style={selected === '1h' ? {backgroundColor:'#f2f2f2',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10} : {backgroundColor:'lightgrey',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10}}>1 hour</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={()=>{setDate(moment(new Date).add(2, 'h').toDate()); setSelected('2h')}}>
              <Text style={selected === '2h' ? {backgroundColor:'#f2f2f2',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10} : {backgroundColor:'lightgrey',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10}}>2 hour</Text>
              </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={()=>setOpen(true)} style={{display:'flex',flexDirection:'row',justifyContent:'flex-start',alignItems:'flex-start',marginTop:10}}>
              <Text style={{backgroundColor:'lightgrey',padding:5,paddingLeft:10,paddingRight:10,borderRadius:10}}>custom</Text>
          </TouchableOpacity>
          </>
}
          {open &&
          <>
          <DatePicker date={date === '' ? new Date() : date} onDateChange={setDate} />
          </>
}
</>}
          <View style={styles.buttonOrder}>
          {(iscomment || isfollowup )&&
                <Button
                  full={true}
                  success={true}
                  style={styles.saveButton}
                  onPress={()=>{sendComment()}}>
                  <Text>Send</Text>
                </Button>
}
{(!iscomment && !isfollowup)&&
                <Button style={{borderRadius: 20}} full={true} warning={true} onPress={()=>{closeComment()}}>
                  <Text>Close</Text>
                </Button>
}
              </View>
          </View>
          </View>
        </Modal>
    </Root>
  );
};

function mapStatetoProps(state: any) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(OnlineResourceDetailPage);
