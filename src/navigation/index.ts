import { Navigation } from 'react-native-navigation';
import * as layouts from './layouts';
import registerScreens from './registerScreens';
import { Color } from '../styles';
import home from '../assets/home.png';
import setting from '../assets/setting.png';
import online from '../assets/online.png';
import feedback from '../assets/feedback.png';
import payment from '../assets/payment.png';
import profile from '../assets/proimg.png';
import farmer from '../assets/newfarmer.png';
import telecaller from '../assets/pngwing.com.png';
import enquiry from '../assets/enquiry.png';
import delivery from '../assets/delivery.png';
import { ComponentIds } from '../constants';
import { store } from '../redux/store';
import { RTU_USER_MOBNO } from '../constants/constant';
import Deal from '../assets/clipart1396548.png';
import FollowUp from '../assets/follow.png';
import growth from '../assets/growth.png';
import More from '../assets/icons8-more-64.png';
import Doctor from '../assets/doctors.png';
const publicScreens = () =>
  Navigation.setRoot({
    root: {
      stack: {
        children: [layouts.Login],
        options: {
          topBar: {
            visible: false,
            drawBehind: true,
            animate: false,
          },
        },
      },
    },
  });

const secureScreens = () => {
  const user = store.getState().auth?.data;

  if (!user || !user.web_admin_role || !user.mobile_no) {
    console.error('Invalid user data, falling back to public screens');
    return publicScreens();
  }

  if (
    user.web_admin_role.toUpperCase() === 'CRM' ||
    user.web_admin_role.toUpperCase() === 'ADMIN'
    // user.web_admin_role !== 'FSO'
  ) {
    Navigation.setRoot({
      root: {
        bottomTabs: {
          id: 'BOTTOM_TABS_LAYOUT',
          children: [
            {
              stack: {
                children: [layouts.Dashboard],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: home,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Dashboard',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },

            {
              stack: {
                children: [layouts.Users],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: profile,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Leads',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            {
              stack: {
                children: [layouts.Conversation],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: feedback,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Cases',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },

            // {
            //   stack: {
            //     children: [layouts.RtuList],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: delivery,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'RTU',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
            {
              stack: {
                children: [layouts.FollowUp],
                options: {
                  bottomTab: {
                    fontSize: 20,
                    icon: FollowUp,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Followups',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            // {
            //   stack: {
            //     children: [layouts.CroDashboard],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: telecaller,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Cro Status',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
            {
              stack: {
                children: [layouts.MoreList],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: More,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'More',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
          ],
          id: 'BottomTabsId',
          options: {
            bottomTabs: {
              backgroundColor: Color.primary,
              // currentTabIndex: 1,
            },
          },
        },
      },
    });
  } else if (
    user.web_admin_role.toUpperCase() === 'SM' ||
    user.web_admin_role.toUpperCase() === 'FSO'
  ) {
    Navigation.setRoot({
      root: {
        bottomTabs: {
          id: 'BOTTOM_TABS_LAYOUT',
          children: [
            {
              stack: {
                children: [layouts.SmDashboard],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: home,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Dashboard',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },

            // {
            //   stack: {
            //     children: [layouts.RtuList],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: delivery,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'RTU',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
            // {
            //   stack: {
            //     children: [layouts.OnlineResourceList],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: online,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Resources',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },

            {
              stack: {
                children: [layouts.Conversation],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: feedback,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Farm Visits',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            {
              stack: {
                children: [layouts.Deal],
                options: {
                  bottomTab: {
                    fontSize: 50,
                    icon: Deal,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Deals',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            // {
            //   stack: {
            //     children: [layouts.Users],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: profile,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Users',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },

            {
              stack: {
                children: [layouts.FollowUp],
                options: {
                  bottomTab: {
                    fontSize: 20,
                    icon: FollowUp,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Followups',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            // {
            //   stack: {
            //     children: [layouts.FieldActivities],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: growth,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Cluster Activities',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
            {
              stack: {
                children: [layouts.MoreList],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: More,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'More',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
          ],
          id: 'BottomTabsId',
          options: {
            bottomTabs: {
              backgroundColor: Color.primary,
              // currentTabIndex: 1,
            },
          },
        },
      },
    });
  } else if (user.web_admin_role.toUpperCase() === 'CRO') {
    Navigation.setRoot({
      root: {
        bottomTabs: {
          id: 'BOTTOM_TABS_LAYOUT',
          children: [
            {
              stack: {
                children: [layouts.Dashboard],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: home,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Dashboard',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            {
              stack: {
                children: [layouts.Users],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: profile,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Leads',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            {
              stack: {
                children: [layouts.Conversation],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: feedback,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Cases',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },

            // {
            //   stack: {
            //     children: [layouts.RtuList],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: delivery,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'RTU',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
            {
              stack: {
                children: [layouts.FollowUp],
                options: {
                  bottomTab: {
                    fontSize: 20,
                    icon: FollowUp,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Followups',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            {
              stack: {
                children: [layouts.MoreList],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: More,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'More',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            // {
            //   stack: {
            //     children: [layouts.OnlineResourceList],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: online,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Resources',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
          ],
          id: 'BottomTabsId',
          options: {
            bottomTabs: {
              backgroundColor: Color.primary,
              // currentTabIndex: 1,
            },
          },
        },
      },
    });
  } else if (user.web_admin_role.toUpperCase() === 'DOCTOR') {
    Navigation.setRoot({
      root: {
        bottomTabs: {
          id: 'BOTTOM_TABS_LAYOUT',
          children: [
            {
              stack: {
                children: [layouts.DoctorDashboard],
                options: {
                  bottomTab: {
                    fontSize: 10,
                    icon: Doctor,
                    iconColor: Color.disableText,
                    selectedFontSize: 14,
                    selectedIconColor: Color.lightText,
                    selectedTextColor: Color.lightText,
                    text: 'Dashboard',
                    textColor: Color.disableText,
                  },
                  topBar: {
                    backButton: {
                      color: Color.lightText,
                    },
                    background: {
                      color: Color.primary,
                    },
                    elevation: 0,
                    subtitle: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                    title: {
                      alignment: 'center',
                      color: Color.lightText,
                    },
                  },
                },
              },
            },
            // {
            //   stack: {
            //     children: [layouts.Conversation],
            //     options: {
            //       bottomTab: {
            //         fontSize: 10,
            //         icon: feedback,
            //         iconColor: Color.disableText,
            //         selectedFontSize: 14,
            //         selectedIconColor: Color.lightText,
            //         selectedTextColor: Color.lightText,
            //         text: 'Cases',
            //         textColor: Color.disableText,
            //       },
            //       topBar: {
            //         backButton: {
            //           color: Color.lightText,
            //         },
            //         background: {
            //           color: Color.primary,
            //         },
            //         elevation: 0,
            //         subtitle: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //         title: {
            //           alignment: 'center',
            //           color: Color.lightText,
            //         },
            //       },
            //     },
            //   },
            // },
          ],
          id: 'BottomTabsId',
          options: {
            bottomTabs: {
              backgroundColor: Color.primary,
              // currentTabIndex: 1,
            },
          },
        },
      },
    });
  }
};

const boot = {
  root: {
    component: {
      id: ComponentIds.Boot,
      name: 'Boot',
    },
  },
};

export { boot, layouts, registerScreens, publicScreens, secureScreens };
