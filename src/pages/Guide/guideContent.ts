import type { AppLocale } from '../../i18n'

export type GuideImage = {
  src: string
  alt: string
  wide?: boolean
}

export type GuideStep = {
  title: string
  text: string
  note?: string
  image?: GuideImage
}

export type GuideSection = {
  id: string
  title: string
  intro?: string
  steps: GuideStep[]
}

export type GuideContent = {
  title: string
  lead: string
  back: string
  sections: GuideSection[]
}

const ru: GuideContent = {
  title: 'Инструкция для перевозчика',
  lead: 'Как зарегистрироваться, войти и провести рейс: от машины в автопарке до закрытия заказа.',
  back: 'На главную',
  sections: [
    {
      id: 'register',
      title: 'Регистрация',
      steps: [
        {
          title: 'Данные',
          text: 'На сайте нажмите «Регистрация». Укажите ФИО, дату и место рождения, пол и телефон. Выберите, куда прислать код: SMS или Telegram. Отметьте согласия и нажмите «Получить код».',
          image: {
            src: '/guide/register.png',
            alt: 'Форма регистрации: личные данные, телефон и согласия',
          },
        },
        {
          title: 'Код',
          text: 'Введите четыре цифры и нажмите «Подтвердить».',
          note: 'Сейчас это тест: сообщение не приходит. Код всегда 5555.',
          image: {
            src: '/guide/otp.png',
            alt: 'Экран подтверждения с кодом 5555',
          },
        },
        {
          title: 'Пароль',
          text: 'Придумайте пароль, повторите его и нажмите «Сохранить».',
          image: {
            src: '/guide/password.png',
            alt: 'Шаг с паролем и подтверждением пароля',
          },
        },
      ],
    },
    {
      id: 'login',
      title: 'Вход',
      steps: [
        {
          title: 'Войти',
          text: 'Нажмите «Войти», введите телефон и пароль.',
          image: {
            src: '/guide/login.png',
            alt: 'Форма входа: телефон и пароль',
          },
        },
        {
          title: 'Если забыли пароль',
          text: 'Нажмите «Забыли пароль?». Укажите телефон, подтвердите код и задайте новый пароль.',
          note: 'На этом тесте код тоже всегда 5555.',
          image: {
            src: '/guide/recovery.png',
            alt: 'Восстановление пароля: телефон и способ получить код',
          },
        },
      ],
    },
    {
      id: 'trip',
      title: 'Рейс',
      intro:
        'Новый аккаунт открывается как заказчик. В шапке кабинета нажмите «Исполнитель» — откроется кабинет перевозчика.',
      steps: [
        {
          title: 'Машина',
          text: 'Откройте «Мои машины» и нажмите «Добавить машину». Без машины в автопарке откликнуться на заказ не получится.',
          image: {
            src: '/guide/vehicles.png',
            alt: 'Раздел «Мои машины» с кнопкой «Добавить машину»',
            wide: true,
          },
        },
        {
          title: 'Найти груз',
          text: 'На главной нажмите «Найти груз» или откройте «Лента заказов» в меню.',
          image: {
            src: '/guide/carrier-home.png',
            alt: 'Кабинет перевозчика с кнопкой «Найти груз»',
            wide: true,
          },
        },
        {
          title: 'Отклик',
          text: 'Откройте заказ и отправьте предложение: ваша цена и машина из автопарка. Пока заказчик не ответит, статус «Торг». Предложение можно отменить.',
          image: {
            src: '/guide/feed.png',
            alt: 'Лента заказов перевозчика',
            wide: true,
          },
        },
        {
          title: 'Договор и выезд',
          text: 'Когда заказчик принял предложение, подпишите договор и выезжайте на погрузку.',
        },
        {
          title: 'Погрузка',
          text: 'На месте пришлите фото кузова. Когда начнётся погрузка, добавьте фото груза и пломбы.',
        },
        {
          title: 'Рейс и разгрузка',
          text: 'В пути отметьте прибытие на разгрузку. После разгрузки подтвердите её фотографиями кузова и дождитесь, пока заказчик закроет заказ.',
        },
      ],
    },
  ],
}

const en: GuideContent = {
  title: 'Carrier guide',
  lead: 'How to register, sign in, and run a trip: from adding a truck to closing the order.',
  back: 'Back to home',
  sections: [
    {
      id: 'register',
      title: 'Sign up',
      steps: [
        {
          title: 'Your details',
          text: 'On the site, choose Sign up. Enter your full name, date and place of birth, gender, and phone. Choose where to receive the code: SMS or Telegram. Accept the consents and press Get code.',
          image: {
            src: '/guide/register.png',
            alt: 'Sign-up form: personal details, phone, and consents',
          },
        },
        {
          title: 'Code',
          text: 'Enter the four digits and press Confirm.',
          note: 'This is a test for now: no message is sent. The code is always 5555.',
          image: {
            src: '/guide/otp.png',
            alt: 'Confirmation screen with the code 5555',
          },
        },
        {
          title: 'Password',
          text: 'Choose a password, repeat it, and press Save.',
          image: {
            src: '/guide/password.png',
            alt: 'Password and password confirmation step',
          },
        },
      ],
    },
    {
      id: 'login',
      title: 'Sign in',
      steps: [
        {
          title: 'Sign in',
          text: 'Press Log in and enter your phone and password.',
          image: {
            src: '/guide/login.png',
            alt: 'Sign-in form: phone and password',
          },
        },
        {
          title: 'If you forgot the password',
          text: 'Press Forgot password? Enter the phone, confirm the code, and set a new password.',
          note: 'During this test the code is also always 5555.',
          image: {
            src: '/guide/recovery.png',
            alt: 'Password recovery: phone and where to send the code',
          },
        },
      ],
    },
    {
      id: 'trip',
      title: 'A trip',
      intro:
        'A new account opens as a customer. In the cabinet header, press Carrier — that opens the carrier desk.',
      steps: [
        {
          title: 'Truck',
          text: 'Open My trucks and press Add truck. You need a truck in the fleet before you can bid.',
          image: {
            src: '/guide/vehicles.png',
            alt: 'My trucks page with the Add truck button',
            wide: true,
          },
        },
        {
          title: 'Find cargo',
          text: 'On the home screen press Find cargo, or open the order feed from the menu.',
          image: {
            src: '/guide/carrier-home.png',
            alt: 'Carrier desk with the Find cargo button',
            wide: true,
          },
        },
        {
          title: 'Offer',
          text: 'Open an order and send an offer: your price and a truck from the fleet. Until the customer replies, the status is Bidding. You can cancel the offer.',
          image: {
            src: '/guide/feed.png',
            alt: 'Carrier order feed',
            wide: true,
          },
        },
        {
          title: 'Contract and departure',
          text: 'When the customer accepts, sign the contract and leave for loading.',
        },
        {
          title: 'Loading',
          text: 'On site, send a photo of the empty body. When loading starts, add photos of the cargo and the seal.',
        },
        {
          title: 'Haul and unloading',
          text: 'On the road, mark arrival for unloading. After unloading, confirm it with body photos and wait until the customer closes the order.',
        },
      ],
    },
  ],
}

const zh: GuideContent = {
  title: '承运商使用说明',
  lead: '如何注册、登录并完成一趟运输：从添加车辆到订单关闭。',
  back: '返回首页',
  sections: [
    {
      id: 'register',
      title: '注册',
      steps: [
        {
          title: '填写资料',
          text: '在网站上点击「注册」。填写姓名、出生日期和出生地、性别和电话。选择验证码发送方式：短信或 Telegram。勾选同意项，然后点击「获取验证码」。',
          image: {
            src: '/guide/register.png',
            alt: '注册表单：个人资料、电话和同意项',
          },
        },
        {
          title: '验证码',
          text: '输入四位数字，然后点击「确认」。',
          note: '目前为测试：不会发送消息。验证码始终是 5555。',
          image: {
            src: '/guide/otp.png',
            alt: '确认页面，验证码为 5555',
          },
        },
        {
          title: '密码',
          text: '设置密码，再输入一次，然后点击「保存」。',
          image: {
            src: '/guide/password.png',
            alt: '设置密码和确认密码',
          },
        },
      ],
    },
    {
      id: 'login',
      title: '登录',
      steps: [
        {
          title: '登录',
          text: '点击「登录」，输入电话和密码。',
          image: {
            src: '/guide/login.png',
            alt: '登录表单：电话和密码',
          },
        },
        {
          title: '忘记密码',
          text: '点击「忘记密码？」。填写电话，确认验证码，然后设置新密码。',
          note: '在这次测试中，验证码同样始终是 5555。',
          image: {
            src: '/guide/recovery.png',
            alt: '找回密码：电话和验证码发送方式',
          },
        },
      ],
    },
    {
      id: 'trip',
      title: '运输',
      intro: '新账户默认是货主。在工作台顶栏点击「承运人」，即可进入承运商工作台。',
      steps: [
        {
          title: '车辆',
          text: '打开「我的车辆」，点击「添加车辆」。车队里没有车辆时无法应标。',
          image: {
            src: '/guide/vehicles.png',
            alt: '我的车辆页面和添加车辆按钮',
            wide: true,
          },
        },
        {
          title: '找货',
          text: '在首页点击「找货」，或从菜单打开订单列表。',
          image: {
            src: '/guide/carrier-home.png',
            alt: '承运商工作台和找货按钮',
            wide: true,
          },
        },
        {
          title: '报价',
          text: '打开订单并提交报价：您的价格和车队中的车辆。货主回复前，状态为「议价」。报价可以取消。',
          image: {
            src: '/guide/feed.png',
            alt: '承运商订单列表',
            wide: true,
          },
        },
        {
          title: '合同与出发',
          text: '货主接受后，签署合同并前往装货地。',
        },
        {
          title: '装货',
          text: '到达后发送车厢照片。开始装货时，补充货物和封签照片。',
        },
        {
          title: '在途与卸货',
          text: '途中标记已到达卸货地。卸货后用车厢照片确认，并等待货主关闭订单。',
        },
      ],
    },
  ],
}

const BY_LOCALE: Record<AppLocale, GuideContent> = { ru, en, zh }

export function guideLocale(language: string): AppLocale {
  if (language.startsWith('zh')) return 'zh'
  if (language.startsWith('en')) return 'en'
  return 'ru'
}

export function guideDocument(locale: AppLocale): GuideContent {
  return BY_LOCALE[locale]
}
