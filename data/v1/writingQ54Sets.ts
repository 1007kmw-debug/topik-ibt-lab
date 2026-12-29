import type { FeedbackLanguage } from "@/lib/grading";

type ThreeItems = readonly [string, string, string];

export interface WritingQ54Set {
  id: string;
  questionNumber: 54;
  points: 50;
  minChars: 600;
  maxChars: 700;
  instructionKo: string;
  titleKo: string;
  passageKo: string;
  questionsKo: ThreeItems;
  translations: Record<FeedbackLanguage, { title: string; questions: ThreeItems }>;
  modelAnswer: string;
  modelAnswerBreakdown: Record<FeedbackLanguage, ThreeItems>;
}

const format = {
  questionNumber: 54,
  points: 50,
  minChars: 600,
  maxChars: 700,
  instructionKo:
    "다음을 주제로 하여 자신의 생각을 600~700자로 쓰시오. 단, 글의 제목을 쓰지 마시오.",
} as const;

// Original practice prompts and Level 6 benchmarks for paid v1.
export const WRITING_Q54_SETS = [
  {
    ...format,
    id: "q54-early-education",
    titleKo: "조기 교육",
    passageKo:
      "취학 전에 글자나 수를 가르치는 부모가 있는가 하면 아이가 충분히 놀 수 있도록 학습을 미루는 부모도 있다. 이와 관련하여 ‘조기 교육’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "부모들이 자녀에게 조기 교육을 시키는 이유는 무엇인가?",
      "조기 교육의 장점과 단점은 무엇인가?",
      "교육을 시작할 시기를 정할 때 무엇을 고려해야 하는가?",
    ],
    translations: {
      en: {
        title: "Early academic learning",
        questions: [
          "Why do parents start teaching academic skills before school age?",
          "What are the benefits and drawbacks of starting early?",
          "What should parents consider when deciding when to start?",
        ],
      },
      ja: {
        title: "早期教育",
        questions: [
          "親が子どもに早期教育を受けさせるのはなぜか。",
          "早期教育にはどのような長所と短所があるか。",
          "教育を始める時期を決める際に何を考慮すべきか。",
        ],
      },
      zh: {
        title: "早期教育",
        questions: [
          "家长为什么要让孩子接受早期教育？",
          "早期教育有哪些利弊？",
          "决定何时开始教育孩子时应考虑哪些因素？",
        ],
      },
      vi: {
        title: "Học chữ và số trước tuổi đi học",
        questions: [
          "Vì sao cha mẹ cho con học chữ và số từ sớm?",
          "Việc học sớm có những lợi ích và hạn chế gì?",
          "Cần cân nhắc điều gì khi quyết định thời điểm bắt đầu cho trẻ học?",
        ],
      },
      id: {
        title: "Belajar membaca dan berhitung sebelum usia sekolah",
        questions: [
          "Mengapa orang tua mengajari anak membaca dan berhitung sejak dini?",
          "Apa manfaat dan kerugian belajar sejak dini?",
          "Apa yang perlu dipertimbangkan saat menentukan kapan anak mulai belajar?",
        ],
      },
    },
    modelAnswer: [
      "같은 반 아이가 벌써 동화책을 혼자 읽는다는 말을 들으면 자녀에게 한글을 가르칠 생각이 없던 부모도 마음이 급해진다. 이처럼 취학 전부터 교과 내용을 미리 가르치는 조기 교육의 배경에는 자녀가 뒤처질지 모른다는 불안이 자리하고 있다.",
      "부모가 불안을 느끼는 데에는 학교에 입학할 무렵 이미 상당수의 아이들이 글을 읽고 쓸 줄 안다는 사정도 한몫한다. 교사가 이를 전제로 수업을 진행할 경우 처음 글자를 접하는 아이는 수업을 따라가기조차 벅차기 때문이다.",
      "물론 글자에 관심을 보이는 아이에게 읽는 법을 알려 주면 스스로 책을 골라 읽는 즐거움을 일찍 맛볼 수 있다. 반면 글의 뜻을 짐작하며 이야기를 즐길 나이에 받아쓰기 점수로 실력을 평가받다 보면 틀릴까 봐 아예 책을 멀리할 수도 있다.",
      "따라서 교육을 시작할 시기를 정할 때에는 또래의 진도보다 아이가 무엇에 호기심을 보이는지 살펴야 한다. 가령 아이가 간판을 보고 글자의 뜻을 묻는다면 함께 동네를 돌며 같은 글자를 찾아보는 것만으로도 충분하다. 학교 역시 입학 후에 한글을 배워도 수업에 참여할 수 있도록 기초부터 가르치고 그 과정을 학부모에게 미리 안내할 필요가 있다.",
      "결국 조기 교육의 가치는 남보다 얼마나 앞섰느냐보다 아이가 다음에 배울 것을 스스로 찾아 나서게 되었느냐에 달려 있다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The opening turns a comparison between two children into a reason for parental anxiety.",
        "Reading for pleasure and dreading dictation show how the same subject can draw children in or put them off.",
        "The shop sign gives parents a way to spot curiosity. “-에 달려 있다” makes that curiosity central to the conclusion.",
      ],
      ja: [
        "同じクラスの子と比べて焦る親の姿から、早期教育を選ぶ動機を導いています。",
        "本を読む楽しさと書き取りへの不安を対比し、文字の学習が子どもに与える二通りの影響を示しています。",
        "看板に興味を示す場面で好奇心を見極める方法を示し、「-에 달려 있다」で教育の価値を判断する基準を明示しています。",
      ],
      zh: [
        "从家长拿孩子和同班同学比较时的焦虑入手，点明家长选择早期教育的动机。",
        "把自主阅读的乐趣与害怕听写的心理放在一起，说明识字教育可能带来的两种结果。",
        "用孩子对招牌感兴趣的例子说明如何观察求知欲，结尾用“-에 달려 있다”明确评价早期教育的标准。",
      ],
      vi: [
        "Mở bài khắc họa nỗi lo khi so sánh con với bạn cùng lớp, qua đó lý giải vì sao cha mẹ cho con học sớm.",
        "Niềm vui tự đọc sách và nỗi sợ viết chính tả cho thấy hai tác động trái ngược của việc học chữ.",
        "Ví dụ về biển hiệu giúp cha mẹ nhận ra lúc trẻ tò mò. Câu kết dùng “-에 달려 있다” để nêu tiêu chí đánh giá việc học sớm.",
      ],
      id: [
        "Pembuka menggambarkan kecemasan orang tua saat membandingkan anak dengan teman sekelasnya sehingga alasan memulai lebih awal terasa nyata.",
        "Kesenangan membaca sendiri dan rasa takut menghadapi dikte memperlihatkan dua dampak belajar membaca dan menulis.",
        "Contoh papan nama toko menunjukkan cara mengenali rasa ingin tahu anak. Penutup memakai “-에 달려 있다” untuk menegaskan tolok ukur keberhasilan belajar.",
      ],
    },
  },
  {
    ...format,
    id: "q54-ai-work",
    titleKo: "인공 지능과 직업 생활",
    passageKo:
      "최근 여러 직종에서 인공 지능이 사람이 하던 업무의 일부를 맡고 있다. 이러한 변화는 일을 배우는 과정에도 영향을 미친다. 이와 관련하여 ‘인공 지능과 직업 생활’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "인공 지능의 도입으로 업무는 어떻게 달라지는가?",
      "이러한 변화로 신입 사원이 겪을 수 있는 어려움은 무엇인가?",
      "이에 대비하여 기업과 직원은 각각 어떤 노력을 해야 하는가?",
    ],
    translations: {
      en: {
        title: "AI in the workplace",
        questions: [
          "How does AI change the work people do?",
          "What difficulties might these changes create for new employees?",
          "How should employers and employees each prepare?",
        ],
      },
      ja: {
        title: "人工知能と仕事",
        questions: [
          "人工知能の導入で業務はどのように変わるか。",
          "その変化によって新入社員はどのような困難に直面し得るか。",
          "それに備えて企業と社員はそれぞれ何をすべきか。",
        ],
      },
      zh: {
        title: "人工智能与职场",
        questions: [
          "引入人工智能会怎样改变工作内容？",
          "这些变化可能给新员工带来哪些困难？",
          "企业和员工应分别如何应对？",
        ],
      },
      vi: {
        title: "Trí tuệ nhân tạo tại nơi làm việc",
        questions: [
          "Việc ứng dụng trí tuệ nhân tạo làm thay đổi công việc như thế nào?",
          "Những thay đổi đó có thể gây khó khăn gì cho nhân viên mới?",
          "Doanh nghiệp và nhân viên cần làm gì để chuẩn bị cho những thay đổi đó?",
        ],
      },
      id: {
        title: "Kecerdasan buatan di tempat kerja",
        questions: [
          "Bagaimana penggunaan kecerdasan buatan mengubah tugas pekerja?",
          "Kesulitan apa yang mungkin dialami karyawan baru akibat perubahan ini?",
          "Apa yang perlu dilakukan perusahaan dan karyawan untuk menghadapinya?",
        ],
      },
    },
    modelAnswer: [
      "인공 지능이 고객의 문의에 답하는 시대에도 상담원의 도움이 절실한 순간이 있다. 잘못 배송된 물건 때문에 중요한 행사를 망친 고객에게는 반품 절차를 몇 번이나 안내해도 소용이 없다. 이 사례는 기술의 발달로 일의 성격이 어떻게 달라지는지를 잘 보여 준다.",
      "인공 지능은 방대한 자료에서 일정한 규칙을 찾아내는 데 능하므로 배송일을 조회하거나 요금을 계산하는 업무를 빠르게 처리한다. 그만큼 상담원은 고객이 입은 손해를 파악하고 보상 범위를 조율하는 일에 더 많은 시간을 쓸 수 있다.",
      "문제는 단순한 업무가 줄어들면서 초보자가 경험을 쌓을 기회마저 사라진다는 점이다. 신입 사원은 비교적 쉬운 문의에 응대하면서 회사의 규정을 익히고 예외를 구별하는 법을 배운다. 이러한 단계를 건너뛴 채 복잡한 분쟁을 떠맡게 되면 규정을 기계적으로 적용하여 오히려 갈등을 키우기 쉽다.",
      "이에 대비해 기업은 숙련된 직원이 실제로 해결한 분쟁을 교육 자료로 활용할 필요가 있다. 신입 사원이 먼저 보상안을 마련한 뒤 선배의 판단과 대조해 보면 어떤 사정을 미처 고려하지 못했는지 알 수 있다. 직원 스스로도 인공 지능이 제시한 답의 근거를 따져 보는 습관을 길러야 한다.",
      "기술이 대신하게 된 업무에 어떤 배움의 기회가 담겨 있었는지 살피고 이를 보완할 때 비로소 일의 효율과 직원의 전문성을 함께 높일 수 있다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "A failed delivery separates routine queries from disputes that require judgment.",
        "“기회마저” highlights a hidden cost. Losing simple tasks also means losing chances to learn the rules.",
        "The remedies match the problem. Employers provide past cases and employees check the reasoning behind AI responses.",
      ],
      ja: [
        "誤配送の事例を通して、定型的な問い合わせと判断を要する交渉の違いを示しています。",
        "「기회마저」で、単純作業とともに規定を学ぶ機会まで失われる点を強調しています。",
        "企業は過去の事例を教材にし、社員はAIの回答の根拠を確かめるという具体策を示しています。",
      ],
      zh: [
        "从送错货的例子切入，区分了常规咨询和需要判断的纠纷。",
        "用“기회마저”强调简单任务减少后，新人连熟悉规章的机会也随之失去。",
        "对策与困难一一对应，企业提供真实案例，员工主动核查人工智能回答的依据。",
      ],
      vi: [
        "Tình huống giao nhầm hàng giúp phân biệt câu hỏi thường gặp với tranh chấp đòi hỏi khả năng phán đoán.",
        "“기회마저” nhấn mạnh rằng khi việc đơn giản ít đi, người mới mất cả cơ hội học quy định.",
        "Giải pháp gắn với từng bên. Doanh nghiệp dùng vụ việc thực tế để đào tạo, còn nhân viên kiểm tra căn cứ của câu trả lời do AI đưa ra.",
      ],
      id: [
        "Kasus salah kirim membedakan pertanyaan rutin dari sengketa yang memerlukan pertimbangan.",
        "“기회마저” menekankan bahwa berkurangnya tugas sederhana ikut menghilangkan kesempatan untuk mempelajari aturan.",
        "Solusinya membagi peran dengan jelas. Perusahaan memakai kasus nyata untuk pelatihan dan karyawan memeriksa dasar jawaban AI.",
      ],
    },
  },
  {
    ...format,
    id: "q54-single-households",
    titleKo: "1인 가구의 증가",
    passageKo:
      "최근 혼자 사는 사람이 늘면서 주거 형태뿐만 아니라 이웃 간에 도움을 주고받는 방식도 달라지고 있다. 이와 관련하여 ‘1인 가구의 증가’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "1인 가구가 늘어나는 원인은 무엇인가?",
      "혼자 사는 사람은 일상에서 어떤 어려움을 겪을 수 있는가?",
      "지역 사회는 이러한 어려움을 줄이기 위해 무엇을 할 수 있는가?",
    ],
    translations: {
      en: {
        title: "The rise in one-person households",
        questions: [
          "Why are more people living alone?",
          "What everyday difficulties might people living alone face?",
          "How can local communities ease these difficulties?",
        ],
      },
      ja: {
        title: "単身世帯の増加",
        questions: [
          "単身世帯が増える原因は何か。",
          "一人暮らしでは日常生活でどのような困難が生じ得るか。",
          "その困難を軽減するために地域社会には何ができるか。",
        ],
      },
      zh: {
        title: "独居家庭的增加",
        questions: [
          "为什么独居家庭越来越多？",
          "独居者在日常生活中可能遇到哪些困难？",
          "社区可以怎样缓解这些困难？",
        ],
      },
      vi: {
        title: "Số hộ một người gia tăng",
        questions: [
          "Vì sao số hộ một người ngày càng tăng?",
          "Người sống một mình có thể gặp khó khăn gì trong sinh hoạt hằng ngày?",
          "Cộng đồng địa phương có thể làm gì để giảm bớt những khó khăn đó?",
        ],
      },
      id: {
        title: "Bertambahnya rumah tangga beranggota satu orang",
        questions: [
          "Mengapa makin banyak orang tinggal sendiri?",
          "Kesulitan sehari-hari apa yang mungkin mereka hadapi?",
          "Apa yang dapat dilakukan masyarakat setempat untuk mengurangi kesulitan tersebut?",
        ],
      },
    },
    modelAnswer: [
      "혼자 살면 식사 시간부터 가구 배치에 이르기까지 자신의 취향에 따라 결정할 수 있다. 그러나 몸이 아파 약을 사러 나가기조차 힘든 날에는 이러한 자유의 이면에 가려져 있던 어려움이 드러난다.",
      "1인 가구가 늘어나는 데에는 생활 방식을 스스로 선택하려는 경향과 더불어 일자리가 일부 지역에 집중되어 있다는 점도 작용한다. 고향에서 가족과 함께 살고 싶어도 출퇴근에 서너 시간이 걸린다면 직장 근처에 따로 거처를 마련할 수밖에 없다.",
      "이렇게 낯선 곳에서 혼자 생활하는 사람은 막상 위급한 일이 생겨도 가까이에서 도와줄 사람을 찾기가 쉽지 않다. 특히 이사를 자주 다니는 경우에는 이웃과 안면을 익힐 만하면 다시 동네를 떠나게 된다. 사소한 부탁조차 할 곳이 없어 치료를 미루다가 병을 키우는 일도 생길 수 있다.",
      "이러한 공백을 메우려면 주민 센터에서 전입 신고를 받을 때 병원 동행이나 식사 배달을 신청하는 방법을 함께 안내하는 것이 좋다. 아울러 동네 공유 주방에 주민들이 정기적으로 모여 저녁 한 끼를 함께 준비하는 자리를 마련한다면 새로 이사 온 사람도 자연스럽게 이웃을 사귈 수 있을 것이다.",
      "혼자 사는 삶의 만족도는 필요할 때 얼마나 쉽게 도움을 청할 수 있느냐에 따라 크게 달라진다. 각자의 독립성을 존중하면서도 서로 의지할 수 있는 여건을 갖추는 일이 중요한 까닭이다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The essay accounts for both personal choice and the concentration of jobs in a few areas.",
        "“-을 만하면” captures how repeated moves interrupt friendships just as neighbors start to get acquainted.",
        "Help with hospital visits meets an immediate need, while shared meals build lasting ties.",
      ],
      ja: [
        "一人暮らしを選ぶ理由を、本人の希望と働き口の地域的な偏りの両面から説明しています。",
        "「-을 만하면」で、近所の人と顔見知りになる頃にまた引っ越すという状況を描いています。",
        "通院の付き添いで当面の困り事に対応し、会食で長期的なつながりを育てるという二段構えの提案です。",
      ],
      zh: [
        "从个人选择和就业机会集中在少数地区两个角度分析独居的原因。",
        "用“-을 만하면”写出每次刚和邻居混个脸熟就又得搬家的处境。",
        "陪同就医能解燃眉之急，定期聚餐则有助于建立长久的邻里关系。",
      ],
      vi: [
        "Bài viết xét cả lựa chọn cá nhân lẫn việc cơ hội việc làm tập trung ở một số khu vực.",
        "“-을 만하면” diễn tả cảnh cứ vừa kịp quen mặt hàng xóm thì lại phải chuyển đi.",
        "Dịch vụ đưa người bệnh đi khám đáp ứng nhu cầu trước mắt, còn những bữa ăn chung giúp xây dựng quan hệ lâu dài.",
      ],
      id: [
        "Dua penyebab dibahas, yaitu pilihan pribadi dan pemusatan lapangan kerja di wilayah tertentu.",
        "“-을 만하면” menggambarkan keadaan orang yang harus pindah lagi setiap kali mulai mengenal tetangga.",
        "Pendampingan ke rumah sakit menjawab kebutuhan mendesak, sedangkan makan bersama secara rutin mempererat hubungan dalam jangka panjang.",
      ],
    },
  },
  {
    ...format,
    id: "q54-repair-economy",
    titleKo: "환경 보호와 경제 성장",
    passageKo:
      "제품을 오래 사용하면 자원을 절약할 수 있다. 이에 제품을 쉽게 수리할 수 있도록 기업에 설계 변경을 요구하자는 의견이 나오고 있다. 이와 관련하여 ‘환경 보호와 경제 성장’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "제품을 수리하기 어렵게 만드는 원인은 무엇인가?",
      "기업에 설계 변경을 의무화하면 어떤 문제가 생길 수 있는가?",
      "환경 보호와 경제 성장을 함께 추구하려면 어떻게 해야 하는가?",
    ],
    translations: {
      en: {
        title: "Environmental protection and economic growth",
        questions: [
          "What makes products difficult to repair?",
          "What problems could arise if companies had to redesign their products?",
          "How can we pursue environmental protection and economic growth together?",
        ],
      },
      ja: {
        title: "環境保護と経済成長",
        questions: [
          "製品の修理を難しくしている原因は何か。",
          "企業に設計変更を義務付けるとどのような問題が生じ得るか。",
          "環境保護と経済成長を両立するにはどうすればよいか。",
        ],
      },
      zh: {
        title: "环境保护与经济增长",
        questions: [
          "哪些因素导致产品难以维修？",
          "强制企业更改设计可能引发哪些问题？",
          "如何兼顾环境保护与经济增长？",
        ],
      },
      vi: {
        title: "Bảo vệ môi trường và tăng trưởng kinh tế",
        questions: [
          "Điều gì khiến sản phẩm khó sửa chữa?",
          "Việc buộc doanh nghiệp thay đổi thiết kế có thể gây ra vấn đề gì?",
          "Làm thế nào để vừa bảo vệ môi trường vừa thúc đẩy tăng trưởng kinh tế?",
        ],
      },
      id: {
        title: "Perlindungan lingkungan dan pertumbuhan ekonomi",
        questions: [
          "Apa yang membuat produk sulit diperbaiki?",
          "Masalah apa yang mungkin timbul jika perusahaan wajib mengubah desain produk?",
          "Bagaimana cara melindungi lingkungan sekaligus mendorong pertumbuhan ekonomi?",
        ],
      },
    },
    modelAnswer: [
      "고장 난 선풍기 한 대를 고치는 데 새 제품을 사는 것보다 더 많은 돈이 든다면 소비자는 선뜻 수리를 택하기 어렵다. 환경을 위해 물건을 오래 쓰자는 호소가 힘을 얻으려면 이처럼 수리 비용이 비싼 까닭부터 살펴볼 필요가 있다.",
      "생산 과정에서 여러 부품을 하나로 붙여 조립하면 작업 시간이 단축되어 제품의 가격을 낮출 수 있다. 반면 작은 스위치 하나만 고장 나도 멀쩡한 부품까지 통째로 갈아야 하므로 수리비는 올라간다. 생산비를 절감하는 방식이 오히려 자원의 낭비를 부추기는 셈이다.",
      "그렇다고 모든 제품의 설계를 당장 바꾸도록 강제하면 새 설비를 들일 여력이 부족한 중소기업은 시장에서 밀려날 수 있다. 늘어난 생산 비용이 판매 가격에 반영될 경우 가계의 부담도 커지기 마련이다.",
      "따라서 우선 고장이 잦은 부품부터 따로 교체할 수 있도록 기준을 마련하되 기업의 규모에 따라 준비 기간을 달리할 필요가 있다. 정부가 중소기업에 설계 변경에 드는 비용의 일부를 지원하고 기업이 부품 공급 기간과 예상 수리비를 공개한다면 소비자는 구입 후에 들 비용까지 따져 제품을 고를 수 있다.",
      "수리하기 쉬운 제품이 소비자의 선택을 받게 되면 기업에도 설계를 개선할 유인이 생긴다. 이처럼 자원을 아끼는 노력이 기업의 경쟁력으로 이어지게 하는 것이 환경 보호와 경제 성장을 함께 추구하는 길이다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "One broken switch explains how cutting assembly costs can increase repair bills.",
        "“그렇다고” introduces an objection to immediate regulation and considers both small firms and households.",
        "Publishing repair costs lets buyers reward better design, giving firms a reason to conserve resources.",
      ],
      ja: [
        "スイッチ一つの故障を例に、組み立て費用の削減が修理費の上昇につながる仕組みを説明しています。",
        "「그렇다고」で一律の規制に疑問を投げかけ、中小企業と家計の負担を検討しています。",
        "修理費の公開が消費者の選択を変え、企業にも省資源に取り組む利点が生まれると論じています。",
      ],
      zh: [
        "以一个开关损坏为例，解释节省组装成本为何反而会推高维修费。",
        "用“그렇다고”引出对立即实施统一规定的质疑，同时考虑中小企业和家庭的负担。",
        "说明公开维修费如何影响消费者的选择，进而鼓励企业通过改进设计节约资源。",
      ],
      vi: [
        "Ví dụ về chiếc công tắc hỏng giải thích vì sao tiết kiệm chi phí lắp ráp lại có thể làm tăng tiền sửa chữa.",
        "“그렇다고” mở đầu phần phản biện, xét gánh nặng của việc áp dụng ngay quy định mới đối với doanh nghiệp nhỏ và vừa cũng như các hộ gia đình.",
        "Bài viết chỉ ra cách công khai phí sửa chữa tác động đến lựa chọn của người mua, từ đó khuyến khích doanh nghiệp tiết kiệm tài nguyên.",
      ],
      id: [
        "Contoh sakelar rusak menjelaskan mengapa penghematan biaya perakitan bisa menaikkan biaya perbaikan.",
        "“그렇다고” mengantar pembahasan tentang beban bagi usaha kecil dan menengah serta rumah tangga jika aturan langsung diberlakukan.",
        "Keterbukaan biaya perbaikan memengaruhi pilihan pembeli sehingga perusahaan terdorong merancang produk yang hemat sumber daya.",
      ],
    },
  },
  {
    ...format,
    id: "q54-success",
    titleKo: "성공의 기준과 삶의 균형",
    passageKo:
      "사회적으로 높은 지위에 오르는 것을 성공으로 보는 사람이 있는가 하면 일과 개인 생활의 균형을 중시하는 사람도 있다. 이와 관련하여 ‘성공의 기준과 삶의 균형’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "사람들이 흔히 직위나 소득으로 성공을 판단하는 이유는 무엇인가?",
      "직장에서의 성과만을 중시하면 어떤 문제가 생길 수 있는가?",
      "자신은 어떤 삶이 성공한 삶이라고 생각하는가?",
    ],
    translations: {
      en: {
        title: "Success and work-life balance",
        questions: [
          "Why do people often judge success by job title or income?",
          "What problems can arise from valuing only achievements at work?",
          "What does a successful life mean to you?",
        ],
      },
      ja: {
        title: "成功の基準と生活のバランス",
        questions: [
          "人はなぜ役職や収入で成功を判断しがちなのか。",
          "仕事の成果だけを重視するとどのような問題が生じ得るか。",
          "あなたはどのような人生が成功した人生だと思うか。",
        ],
      },
      zh: {
        title: "成功的标准与工作生活平衡",
        questions: [
          "人们为什么常用职位或收入衡量成功？",
          "只重视工作成绩可能带来哪些问题？",
          "你认为什么样的人生才算成功？",
        ],
      },
      vi: {
        title: "Tiêu chí thành công và sự cân bằng giữa công việc và cuộc sống",
        questions: [
          "Vì sao người ta thường đánh giá thành công qua chức vụ hoặc thu nhập?",
          "Chỉ coi trọng thành tích trong công việc có thể gây ra vấn đề gì?",
          "Theo bạn, thế nào là một cuộc sống thành công?",
        ],
      },
      id: {
        title: "Ukuran kesuksesan dan keseimbangan hidup",
        questions: [
          "Mengapa orang sering menilai kesuksesan dari jabatan atau penghasilan?",
          "Masalah apa yang bisa timbul jika hanya prestasi kerja yang dianggap penting?",
          "Menurut Anda, seperti apa kehidupan yang sukses?",
        ],
      },
    },
    modelAnswer: [
      "승진을 앞두고 저녁마다 연습에 나가던 합창단을 그만둔 사람이 있다. 바라던 자리에 오른 뒤에도 동료들과 무대에 섰을 때가 가장 행복했다고 한다면 그가 성공을 거두었다고 단언하기는 어렵다. 무엇을 성공의 기준으로 삼느냐에 따라 같은 선택에 대한 평가도 달라지기 때문이다.",
      "사람들이 흔히 직위나 소득으로 성공을 판단하는 까닭은 성취의 정도를 남과 비교하기가 쉽기 때문이다. 오랜 연습 끝에 다른 사람의 목소리에 맞추어 노래할 수 있게 된 기쁨은 연봉이 얼마나 올랐는지에 비해 남에게 설명하기가 훨씬 어렵다.",
      "그러나 남이 알아주는 성과에만 매달리면 정작 자신에게 소중한 일이 무엇인지 돌아볼 여유를 잃게 된다. 더구나 함께 연습하는 시간을 거듭 비우면 동료들은 다른 단원을 구하게 된다. 나중에 여유가 생기더라도 그동안 쌓아 온 관계까지 되찾을 수 있으리라는 보장은 없다.",
      "나는 자신이 가치 있게 여기는 일을 꾸준히 해 나갈 수 있는 삶이 성공한 삶이라고 본다. 물론 중요한 사업을 맡아 한동안 일에 전념해야 할 때도 있다. 이때에도 동료들과 미리 상의하여 다음 공연부터 다시 참여하기로 약속한다면 잠시 일을 우선하더라도 삶의 다른 한 부분을 지킬 수 있다.",
      "결국 성공을 가늠하려면 새로 얻은 지위와 더불어 그 자리에 오르는 동안 자신이 지키고자 했던 것을 얼마나 지켜 냈는지도 살펴야 한다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The opening invites readers to judge a promotion in light of what the singer gave up.",
        "“보장은 없다” explains why making time later may fail to restore lost relationships.",
        "The writer allows for busy periods and makes the personal definition of success concrete by arranging a return to the choir.",
      ],
      ja: [
        "昇進のために合唱団を辞めた人の例を挙げ、失ったものも含めて成功を考えるよう促しています。",
        "「보장은 없다」で、後から時間ができても人間関係を取り戻せるとは限らないと指摘しています。",
        "仕事に専念する時期も認めた上で、合唱団への復帰を約束する例で自分の成功観を具体化しています。",
      ],
      zh: [
        "开篇写一个人为升职而退出合唱团，引导读者衡量这次升职的代价。",
        "用“보장은 없다”说明日后即使有了时间，也未必能挽回失去的人际关系。",
        "承认有时需要专心工作，再以约定重返合唱团为例，具体阐明自己的成功观。",
      ],
      vi: [
        "Câu chuyện rời dàn hợp xướng để được thăng chức gợi người đọc cân nhắc cái giá của thành công.",
        "“보장은 없다” cho thấy dù sau này có thời gian, ta cũng chưa chắc nối lại được những mối quan hệ đã mất.",
        "Người viết thừa nhận có lúc cần dồn sức cho công việc rồi dùng lời hẹn trở lại dàn hợp xướng để minh họa quan niệm thành công của mình.",
      ],
      id: [
        "Kisah anggota paduan suara yang mengejar promosi mengajak pembaca menimbang apa yang ia korbankan.",
        "“보장은 없다” menegaskan bahwa waktu luang di kemudian hari belum tentu bisa memulihkan hubungan yang renggang.",
        "Penulis mengakui bahwa pekerjaan terkadang perlu diutamakan. Janji untuk kembali ke paduan suara memperjelas makna sukses baginya.",
      ],
    },
  },
  {
    ...format,
    id: "q54-senior-employment",
    titleKo: "고령화 사회와 노인 일자리",
    passageKo:
      "평균 수명이 길어지면서 정년을 맞은 뒤에도 일을 계속하려는 노인이 많아지고 있다. 이에 따라 노인에게 적합한 일자리를 마련하는 일이 사회적 과제가 되고 있다. 이와 관련하여 ‘고령화 사회와 노인 일자리’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "은퇴 후에도 일하려는 노인이 많은 이유는 무엇인가?",
      "노인 일자리의 수를 늘리는 데만 치중하면 어떤 문제가 생기는가?",
      "노인의 경험을 살릴 수 있는 일자리를 마련하려면 어떻게 해야 하는가?",
    ],
    translations: {
      en: {
        title: "Employment for older people in an aging society",
        questions: [
          "Why do many older people want to work after retirement?",
          "What problems arise when the focus is solely on creating more jobs for older people?",
          "How can we create jobs that draw on older people's experience?",
        ],
      },
      ja: {
        title: "高齢化社会と高齢者の就労",
        questions: [
          "退職後も働きたい高齢者が多いのはなぜか。",
          "高齢者向けの仕事を増やすことだけに力を入れると、どのような問題が生じるか。",
          "高齢者の経験を生かせる仕事をつくるにはどうすればよいか。",
        ],
      },
      zh: {
        title: "老龄化社会与老年人就业",
        questions: [
          "为什么许多老年人退休后仍想工作？",
          "如果只注重增加老年人的就业岗位，会出现什么问题？",
          "怎样才能创造让老年人发挥经验优势的工作岗位？",
        ],
      },
      vi: {
        title: "Xã hội già hóa và việc làm cho người cao tuổi",
        questions: [
          "Vì sao nhiều người cao tuổi vẫn muốn làm việc sau khi nghỉ hưu?",
          "Chỉ chú trọng tăng số việc làm cho người cao tuổi sẽ gây ra vấn đề gì?",
          "Làm thế nào để tạo việc làm giúp người cao tuổi phát huy kinh nghiệm?",
        ],
      },
      id: {
        title: "Masyarakat yang menua dan lapangan kerja bagi lansia",
        questions: [
          "Mengapa banyak lansia masih ingin bekerja setelah pensiun?",
          "Apa akibatnya jika perhatian hanya tertuju pada jumlah lowongan kerja bagi lansia?",
          "Bagaimana cara menciptakan pekerjaan yang memanfaatkan pengalaman lansia?",
        ],
      },
    },
    modelAnswer: [
      "삼십 년 동안 재봉 일을 해 온 사람이 정년을 맞았다고 해서 하루아침에 옷을 짓는 솜씨까지 잃는 것은 아니다. 그런데도 은퇴한 뒤에는 그 솜씨를 발휘할 일자리를 구하기가 쉽지 않다. 고령화가 진행될수록 이러한 경험을 어떻게 살릴 것인지가 중요한 과제로 떠오른다.",
      "은퇴 후에도 일하려는 노인이 많은 까닭은 무엇보다 생계를 꾸려 가야 할 기간이 길어졌기 때문이다. 연금만으로 생활비를 충당하기 어려운 이들에게는 매달 일정한 수입이 절실하다. 경제적으로 여유가 있더라도 자신이 여전히 누군가에게 필요한 존재임을 확인하고 싶어 일터를 찾는 이도 있다.",
      "그러나 노인 일자리 사업의 성과를 참여 인원으로만 평가하면 짧은 기간에 많은 사람을 배치하기 쉬운 업무에 일자리가 쏠리게 된다. 이 경우 숙련된 기술자가 경력을 살리지 못하는 한편 정작 기술을 배울 사람이 없어 문을 닫는 가게도 생긴다.",
      "이러한 불일치를 해소하려면 지방 자치 단체가 구직자의 경력과 동네 사업장의 수요를 함께 조사해야 한다. 가령 수선집에서 일손을 구한다면 은퇴한 재봉사가 오후에만 나와 까다로운 수선을 맡고 그 요령을 젊은 직원에게 전수하도록 주선할 수 있다.",
      "이처럼 노인이 쌓아 온 경험에 합당한 대가를 받으며 일할 수 있을 때 노후의 소득을 보장하는 일과 지역의 기술을 이어 가는 일이 함께 가능해진다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The retired tailor brings the issue of unused skills into focus from the first sentence.",
        "“한편” links two sides of the mismatch. Skilled workers go unused while shops struggle to pass on their craft.",
        "The afternoon shift shows how one job can provide income and give younger staff practical training.",
      ],
      ja: [
        "冒頭で定年を迎えた縫製職人を取り上げ、技能を生かす場がないという課題を示しています。",
        "「한편」で、腕を振るえない職人と後継者に困る店の状況を結び付けています。",
        "午後だけ働く例で、収入の確保と若手への技術の継承を両立できることを示しています。",
      ],
      zh: [
        "开篇以退休裁缝为例，点出一身手艺无处施展的问题。",
        "用“한편”把老师傅难以发挥专长和店铺后继无人的困境联系起来。",
        "以每天下午到店工作为例，说明老年人如何在获得收入的同时向年轻人传授手艺。",
      ],
      vi: [
        "Hình ảnh người thợ may về hưu đặt ra vấn đề tay nghề bị bỏ phí ngay từ câu đầu.",
        "“한편” nối hai mặt của vấn đề. Thợ giỏi không có dịp dùng nghề trong khi cửa hàng thiếu người kế nghiệp.",
        "Ví dụ về ca làm buổi chiều cho thấy người thợ vừa có thu nhập vừa có thể truyền nghề cho nhân viên trẻ.",
      ],
      id: [
        "Kisah penjahit yang pensiun langsung menyoroti keterampilan yang belum termanfaatkan.",
        "“한편” menghubungkan dua masalah. Tenaga terampil sulit menerapkan keahliannya sementara pemilik usaha kesulitan mencari penerus.",
        "Contoh bekerja pada sore hari menunjukkan bagaimana penjahit bisa memperoleh penghasilan sekaligus melatih pegawai muda.",
      ],
    },
  },
  {
    ...format,
    id: "q54-social-media",
    titleKo: "디지털 소통(SNS)과 인간관계",
    passageKo:
      "소셜 미디어를 통해 지인의 근황을 쉽게 접할 수 있게 되었다. 그러나 소식을 자주 주고받는다고 해서 서로를 더 잘 이해하게 되는 것은 아니다. 이와 관련하여 ‘디지털 소통(SNS)과 인간관계’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "사람들이 소셜 미디어로 소통하는 이유는 무엇인가?",
      "이러한 소통 방식은 인간관계에 어떤 긍정적·부정적 영향을 미치는가?",
      "소셜 미디어를 이용하면서 가까운 사람과의 관계를 돈독히 하려면 어떻게 해야 하는가?",
    ],
    translations: {
      en: {
        title: "Digital communication on social media and personal relationships",
        questions: [
          "Why do people communicate through social media?",
          "What positive and negative effects does this have on relationships?",
          "How can people use social media to strengthen ties with those close to them?",
        ],
      },
      ja: {
        title: "SNSでの交流と人間関係",
        questions: [
          "人々がSNSでやり取りするのはなぜか。",
          "こうした交流は人間関係にどのような良い影響と悪い影響を与えるか。",
          "SNSを利用しながら身近な人との絆を深めるにはどうすればよいか。",
        ],
      },
      zh: {
        title: "社交媒体上的数字交流与人际关系",
        questions: [
          "人们为什么通过社交媒体交流？",
          "这种交流方式对人际关系有哪些积极和消极的影响？",
          "使用社交媒体时，怎样才能与身边亲近的人增进感情？",
        ],
      },
      vi: {
        title: "Giao tiếp qua mạng xã hội và các mối quan hệ",
        questions: [
          "Vì sao mọi người giao tiếp qua mạng xã hội?",
          "Cách giao tiếp này ảnh hưởng tích cực và tiêu cực ra sao đến các mối quan hệ?",
          "Làm thế nào để thắt chặt tình cảm với người thân và bạn bè khi dùng mạng xã hội?",
        ],
      },
      id: {
        title: "Komunikasi digital di media sosial dan hubungan antarpribadi",
        questions: [
          "Mengapa orang berkomunikasi melalui media sosial?",
          "Apa dampak positif dan negatif cara berkomunikasi ini terhadap hubungan antarpribadi?",
          "Bagaimana cara mempererat hubungan dengan orang terdekat saat menggunakan media sosial?",
        ],
      },
    },
    modelAnswer: [
      "오랫동안 연락이 끊겼던 친구가 올린 사진 한 장을 계기로 다시 안부를 주고받는 일이 있다. 반대로 매일 서로의 게시물을 읽으면서도 정작 친구가 힘든 시기를 보내고 있다는 사실을 뒤늦게 알게 되기도 한다. 소셜 미디어로 이어진 관계의 두 단면이다.",
      "사람들이 소셜 미디어를 즐겨 쓰는 까닭은 서로 시간을 맞추지 않고도 일상을 나눌 수 있기 때문이다. 밤늦게 퇴근하는 사람도 점심때 친구가 올린 글에 여유가 생긴 뒤 답을 남길 수 있다. 전화를 걸기에는 다소 어색한 사이에도 짧은 댓글로 말을 건네기가 한결 수월하다.",
      "이처럼 가볍게 말을 걸 수 있다는 점은 멀리 떨어진 친구와 인연을 이어 가는 데 도움이 된다. 다만 화면에 드러난 모습만으로 상대의 형편을 짐작하다 보면 오히려 마음의 거리가 벌어질 수 있다. 모처럼 나들이를 다녀온 사진을 보고 잘 지내는 줄 알았는데 실은 오랜 간병 끝에 겨우 하루를 낸 것일 수도 있다.",
      "따라서 가까운 사람의 소식을 접했을 때에는 게시물에 대한 감상을 남기는 데서 한 걸음 더 나아갈 필요가 있다. 사진 속 풍경이 멋지다는 말에 요즘은 좀 쉴 만한지 묻는 한마디를 덧붙이면 친구가 미처 꺼내지 못한 이야기를 털어놓을 기회가 생긴다.",
      "결국 관계의 깊이를 좌우하는 것은 서로의 소식을 접하는 횟수보다 그 소식 너머의 사정에 귀를 기울이는 태도이다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "Two contrasting friendships establish the difference between frequent contact and genuine understanding.",
        "The caregiver's day out shows why a cheerful photo can lead to a mistaken assumption.",
        "“한 걸음 더 나아갈” leads into a practical example of turning a comment on a photo into a caring question.",
      ],
      ja: [
        "対照的な二つの例から、連絡の頻度と相手への理解の深さを区別しています。",
        "介護の合間の外出を例に、楽しそうな写真から相手の状況を誤解する過程を描いています。",
        "「한 걸음 더 나아갈」に続けて、写真の感想に相手を気遣う一言を添える例を示しています。",
      ],
      zh: [
        "开篇对比两种交友情境，区分联系频繁与真正了解对方。",
        "以长期照顾病人的朋友难得出游为例，说明一张开心的照片如何让人误判近况。",
        "用“한 걸음 더 나아갈”引出具体做法，在评论照片之余多问一句，表达关心。",
      ],
      vi: [
        "Hai tình huống trái ngược giúp phân biệt việc thường xuyên liên lạc với việc thực sự hiểu nhau.",
        "Chuyến đi chơi hiếm hoi của người chăm bệnh cho thấy một bức ảnh vui vẻ có thể khiến ta hiểu lầm ra sao.",
        "Sau “한 걸음 더 나아갈”, bài viết minh họa cách hỏi thăm bạn ngoài việc bình luận về bức ảnh.",
      ],
      id: [
        "Dua situasi yang bertolak belakang memperjelas perbedaan antara sering berkabar dan saling memahami.",
        "Foto liburan singkat seseorang yang merawat orang sakit menunjukkan bagaimana kesan ceria bisa menyesatkan.",
        "Setelah “한 걸음 더 나아갈”, penulis memberi contoh cara menambahkan pertanyaan penuh perhatian saat mengomentari foto.",
      ],
    },
  },
  {
    ...format,
    id: "q54-lifelong-learning",
    titleKo: "평생 교육의 필요성",
    passageKo:
      "오늘날에는 학교를 졸업한 후에도 다양한 분야의 지식과 기술을 익힐 기회가 많다. 그러나 누구나 자신에게 필요한 교육을 원하는 때에 받을 수 있는 것은 아니다. 이와 관련하여 ‘평생 교육의 필요성’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "성인이 된 후에도 계속 배워야 하는 이유는 무엇인가?",
      "성인이 필요한 교육을 받는 데 어떤 어려움이 있는가?",
      "평생 교육의 효과를 높이기 위해 지역 사회와 학습자는 각각 어떤 노력을 해야 하는가?",
    ],
    translations: {
      en: {
        title: "The need for lifelong learning",
        questions: [
          "Why should people continue learning as adults?",
          "What makes it difficult for adults to get the education they need?",
          "What can local communities and learners each do to make lifelong learning more effective?",
        ],
      },
      ja: {
        title: "生涯学習の必要性",
        questions: [
          "大人になっても学び続ける必要があるのはなぜか。",
          "大人が必要な教育を受ける際にどのような困難があるか。",
          "生涯学習の効果を高めるために地域社会と学習者はそれぞれ何をすべきか。",
        ],
      },
      zh: {
        title: "终身学习的必要性",
        questions: [
          "为什么成年后仍需继续学习？",
          "成年人在接受所需教育时面临哪些困难？",
          "为提高终身学习的成效，社区和学习者各应做出哪些努力？",
        ],
      },
      vi: {
        title: "Sự cần thiết của việc học suốt đời",
        questions: [
          "Vì sao cần tiếp tục học khi đã trưởng thành?",
          "Người lớn gặp khó khăn gì khi muốn học những điều mình cần?",
          "Cộng đồng địa phương và người học cần làm gì để nâng cao hiệu quả học tập suốt đời?",
        ],
      },
      id: {
        title: "Pentingnya belajar sepanjang hayat",
        questions: [
          "Mengapa orang perlu terus belajar setelah dewasa?",
          "Apa kesulitan orang dewasa dalam memperoleh pendidikan yang mereka butuhkan?",
          "Apa yang dapat dilakukan masyarakat setempat dan peserta didik agar pembelajaran sepanjang hayat lebih efektif?",
        ],
      },
    },
    modelAnswer: [
      "동네 하천에서 물고기가 잇따라 죽자 주민들이 구청에 수질 검사를 요청한 경우를 생각해 볼 수 있다. 막상 검사 결과를 받아 들고도 수치가 무엇을 뜻하는지 모르면 구체적인 대책을 요구하기 어렵다. 학교를 졸업한 지 오래된 이들에게도 배움이 필요한 이유를 여기에서 찾을 수 있다.",
      "성인이 되면 학교에서 미처 다루지 못한 문제에 부딪히는 데다 이미 배운 지식만으로는 그 원인을 가려내기 어려운 경우가 많다. 하천의 오염 여부를 판단하려면 수질 기준을 알아야 할 뿐만 아니라 비가 오기 전과 후에 측정한 값을 그대로 비교해도 되는지 따져 볼 줄 알아야 한다.",
      "문제는 정작 배울 필요를 느낀 사람이 수업을 듣기 어렵다는 점이다. 낮에 일하는 주민에게는 평일 오후에 열리는 강좌가 아무리 유익해도 소용이 없다. 시간을 내어 참석하더라도 전문 용어의 뜻을 풀이하는 데 그친다면 정작 손에 든 자료를 해석하기는 여전히 어렵다.",
      "이에 지역 도서관은 주민들이 궁금해하는 문제를 미리 접수하여 저녁이나 주말에 소규모 수업을 열 수 있다. 주민들도 각자 모은 자료를 가져와 전문가와 함께 분석한 뒤 그 결과를 토대로 구청에 보낼 질의서를 직접 작성해 보는 것이 좋다.",
      "배운 내용을 바탕으로 자기 동네의 문제에 목소리를 낼 수 있게 되면 배움의 성과는 이웃에게도 돌아간다. 평생 교육이 주민의 참여를 이끌어 내는 힘도 여기에 있다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "A water quality report gives readers a specific reason to keep learning after graduation.",
        "“뿐만 아니라” distinguishes knowing a standard from judging whether two measurements are comparable.",
        "Drafting a letter to the district office shows how learners can put a local class to immediate use.",
      ],
      ja: [
        "水質検査の報告書を例に、卒業後も学び続ける理由を具体的に示しています。",
        "「뿐만 아니라」で、基準を知ることに加えて測定値を比較できるか判断する力も必要だと述べています。",
        "区役所への質問書を作る場面で、地域の講座で学んだことをすぐに活用する方法を示しています。",
      ],
      zh: [
        "从读懂水质检测报告的实际需要出发，说明毕业后继续学习的意义。",
        "用“뿐만 아니라”指出，除了了解标准，还要能判断两次测量结果是否具有可比性。",
        "以起草给区政府的问询函为例，说明居民如何把社区课堂所学立即付诸实践。",
      ],
      vi: [
        "Báo cáo chất lượng nước cho thấy một lý do cụ thể để tiếp tục học sau khi tốt nghiệp.",
        "“뿐만 아니라” cho thấy ngoài việc biết tiêu chuẩn, người học còn cần đánh giá xem hai kết quả đo có thể so sánh với nhau hay không.",
        "Việc soạn thư gửi chính quyền quận minh họa cách áp dụng ngay kiến thức từ lớp học tại địa phương.",
      ],
      id: [
        "Laporan kualitas air memberi alasan konkret untuk terus belajar setelah lulus.",
        "“뿐만 아니라” menunjukkan bahwa selain mengetahui standar, warga perlu menilai apakah dua hasil pengukuran bisa dibandingkan.",
        "Penyusunan surat kepada pemerintah setempat menunjukkan cara warga langsung menerapkan hasil belajar.",
      ],
    },
  },
  {
    ...format,
    id: "q54-cultural-diversity",
    titleKo: "다문화 사회와 문화 다양성",
    passageKo:
      "다양한 문화적 배경을 지닌 사람들이 한 사회에서 살아가고 있다. 서로의 문화를 이해하기 위한 교류의 기회도 늘고 있다. 이와 관련하여 ‘다문화 사회와 문화 다양성’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "오늘날 우리 주변에서 문화 다양성은 어떤 모습으로 나타나는가?",
      "개인의 문화를 출신 국가만으로 판단하면 어떤 문제가 생기는가?",
      "일상에서 문화 다양성을 존중하기 위해 어떤 노력을 할 수 있는가?",
    ],
    translations: {
      en: {
        title: "Multicultural societies and cultural diversity",
        questions: [
          "How does cultural diversity manifest itself around us today?",
          "What problems arise when we judge a person's culture solely by national origin?",
          "What can we do to respect cultural diversity in everyday life?",
        ],
      },
      ja: {
        title: "多文化社会と文化の多様性",
        questions: [
          "今日、身近なところで文化の多様性はどのような形で見られるか。",
          "出身国だけで個人の文化を判断するとどのような問題が生じるか。",
          "日常生活で文化の多様性を尊重するために何ができるか。",
        ],
      },
      zh: {
        title: "多元文化社会与文化多样性",
        questions: [
          "当今我们身边的文化多样性有哪些表现？",
          "仅凭来自哪个国家来判断一个人的文化背景会产生哪些问题？",
          "在日常生活中可以怎样尊重文化多样性？",
        ],
      },
      vi: {
        title: "Xã hội đa văn hóa và sự đa dạng văn hóa",
        questions: [
          "Ngày nay, sự đa dạng văn hóa thể hiện như thế nào quanh ta?",
          "Chỉ dựa vào quốc gia xuất thân để nhận định về văn hóa của một người sẽ gây ra vấn đề gì?",
          "Ta có thể làm gì để tôn trọng sự đa dạng văn hóa trong đời sống hằng ngày?",
        ],
      },
      id: {
        title: "Masyarakat multikultural dan keragaman budaya",
        questions: [
          "Bagaimana keragaman budaya terlihat di sekitar kita saat ini?",
          "Masalah apa yang muncul jika budaya seseorang dinilai hanya dari negara asalnya?",
          "Apa yang dapat kita lakukan untuk menghargai keragaman budaya dalam kehidupan sehari-hari?",
        ],
      },
    },
    modelAnswer: [
      "학교에서 여러 나라의 음식을 맛보는 행사를 열면서 한 학생에게 부모의 고향 음식을 만들어 오라고 하였다. 정작 그 학생이 그 음식을 먹어 본 적조차 없다면 서로의 문화를 이해하자는 행사가 오히려 그를 난처하게 만들 수 있다.",
      "일이나 학업을 위해 국경을 넘어 이주하는 사람이 늘면서 한 교실에서 서로 다른 문화적 배경을 지닌 학생들이 함께 공부하는 모습도 낯설지 않게 되었다. 한 가족 안에서도 부모가 자란 곳과 자녀가 나고 자란 곳이 달라 세대에 따라 익숙한 생활 방식이 다르기도 하다.",
      "그런데 이러한 차이를 고려하지 않은 채 부모의 출신지만으로 자녀의 문화를 단정하면 개인은 한 나라를 대표해야 한다는 부담을 떠안게 된다. 다른 학생들 역시 친구 한 명의 경험을 그 나라 사람 모두의 생활 방식으로 받아들이기 쉽다. 편견을 해소하려던 자리가 도리어 편견을 굳히는 셈이다.",
      "따라서 학교에서는 학생들이 각자 소개하고 싶은 문화를 스스로 고르게 하는 것이 바람직하다. 가령 온 가족이 즐겨 먹는 음식을 주제로 삼으면 같은 요리라도 집집마다 재료를 달리 쓰는 이유를 들을 수 있다. 친구의 설명을 듣는 학생도 어느 나라 음식인지에 앞서 그 집에서 언제부터 그 음식을 먹었는지 물어볼 수 있다.",
      "문화 다양성을 존중하는 태도는 이처럼 한 사람이 자신의 경험을 자기 말로 설명할 수 있도록 기회를 주는 데서 비롯된다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The opening shows how a well-intentioned food festival could put a student on the spot.",
        "“도리어” marks a reversal as an event meant to challenge stereotypes ends up reinforcing them.",
        "Asking about a family recipe lets a classmate speak from experience without representing a whole country.",
      ],
      ja: [
        "善意で企画した食文化の行事が生徒を困らせかねないことを冒頭で示しています。",
        "「도리어」で、偏見をなくすはずの行事がかえって偏見を強めるという逆説を際立たせています。",
        "家庭料理の由来を尋ねれば、国を代表せずに自分の経験を語れるという実践例を挙げています。",
      ],
      zh: [
        "开篇写出一场出于好意的美食活动也可能让学生为难。",
        "用“도리어”点出反差，本想消除偏见的活动反而可能加深偏见。",
        "询问一道菜在家里的来历，让同学能讲自己的经历，无须代表整个国家发言。",
      ],
      vi: [
        "Mở bài cho thấy một ngày hội ẩm thực xuất phát từ ý tốt vẫn có thể khiến học sinh khó xử.",
        "“도리어” nhấn mạnh nghịch lý khi hoạt động nhằm xóa bỏ định kiến lại có thể củng cố định kiến.",
        "Hỏi về món ăn gia đình giúp bạn học kể trải nghiệm riêng mà không phải đại diện cho cả một nước.",
      ],
      id: [
        "Pembuka menunjukkan bagaimana acara kuliner yang bermaksud baik bisa membuat siswa serba salah.",
        "“도리어” menegaskan ironi ketika acara untuk menghapus prasangka justru memperkuatnya.",
        "Bertanya tentang riwayat masakan keluarga memberi teman kesempatan berbagi pengalaman tanpa harus mewakili seluruh negara.",
      ],
    },
  },
  {
    ...format,
    id: "q54-rational-consumption",
    titleKo: "소비 문화와 합리적 소비",
    passageKo:
      "온라인과 오프라인에서 다양한 할인 행사가 열리고 있다. 할인 혜택을 이용하면 지출을 줄일 수 있지만 계획에 없던 물건까지 사는 경우도 있다. 이와 관련하여 ‘소비 문화와 합리적 소비’에 대해 아래의 내용을 중심으로 자신의 생각을 쓰시오.",
    questionsKo: [
      "소비자가 할인 행사에서 필요 이상으로 물건을 사는 이유는 무엇인가?",
      "이러한 소비 습관은 일상생활에 어떤 문제를 일으키는가?",
      "합리적인 소비를 위해 개인은 어떤 노력을 해야 하는가?",
    ],
    translations: {
      en: {
        title: "Consumer culture and rational spending",
        questions: [
          "Why do shoppers buy more than they need during sales?",
          "What problems does this spending habit cause in daily life?",
          "What can individuals do to make rational purchasing decisions?",
        ],
      },
      ja: {
        title: "消費文化と合理的な消費",
        questions: [
          "セールで必要以上に物を買ってしまうのはなぜか。",
          "こうした消費習慣は日常生活にどのような問題をもたらすか。",
          "合理的な消費のために個人はどのような努力をすべきか。",
        ],
      },
      zh: {
        title: "消费文化与理性消费",
        questions: [
          "消费者为什么会在促销时购买超出实际需要的商品？",
          "这种消费习惯会给日常生活带来哪些问题？",
          "个人应如何做到理性消费？",
        ],
      },
      vi: {
        title: "Văn hóa tiêu dùng và tiêu dùng hợp lý",
        questions: [
          "Vì sao người tiêu dùng mua quá nhu cầu trong các đợt giảm giá?",
          "Thói quen này gây ra vấn đề gì trong cuộc sống hằng ngày?",
          "Mỗi người cần làm gì để tiêu dùng hợp lý?",
        ],
      },
      id: {
        title: "Budaya konsumsi dan perilaku belanja rasional",
        questions: [
          "Mengapa konsumen membeli lebih dari yang dibutuhkan saat ada diskon?",
          "Masalah apa yang ditimbulkan kebiasaan ini dalam kehidupan sehari-hari?",
          "Apa yang perlu dilakukan setiap orang agar bisa berbelanja secara rasional?",
        ],
      },
    },
    modelAnswer: [
      "운동화를 한 켤레 사러 갔다가 두 켤레나 사고도 돈을 아꼈다고 생각할 때가 있다. 두 번째 상품을 반값에 산 덕분이다. 그러나 신발장에 넣어 둔 두 번째 운동화를 한 번도 신지 않았다면 알뜰한 소비를 했다고 보기는 어렵다.",
      "사람들이 필요 이상으로 물건을 사는 데에는 할인 혜택을 놓치면 그만큼 손해를 본다고 느끼는 심리가 작용한다. 특히 판매자가 행사 종료까지 남은 시간을 초 단위로 보여 주면 소비자는 물건의 쓰임새를 따져 보기보다 기한 안에 결제를 마치는 데 신경을 쏟게 된다.",
      "이러한 구매가 습관으로 굳어지면 한 번에 지출하는 금액은 크지 않더라도 정작 필요한 곳에 쓸 돈이 부족해진다. 게다가 쓰지 않는 물건이 집 안에 쌓일수록 이미 가진 물건을 찾기가 어려워져 같은 물건을 또 사는 악순환에 빠지기 쉽다.",
      "이를 막으려면 장을 보기 전에 집에 있는 물건부터 살펴보고 필요한 품목과 수량을 적어 두는 것이 좋다. 목록에 없던 물건이 눈에 띌 때에는 언제 어디서 쓸 것인지 구체적으로 떠올려 볼 필요가 있다. 마땅한 용도가 생각나지 않는다면 할인 행사가 끝나더라도 일단 구입을 미루는 편이 낫다.",
      "결국 합리적인 소비를 했는지 판단하려면 정가에서 얼마를 깎았느냐보다 지불한 돈에 걸맞게 그 물건을 얼마나 잘 활용했느냐를 따져야 한다.",
    ].join("\n"),
    modelAnswerBreakdown: {
      en: [
        "The unworn second pair of shoes calls the apparent savings into question.",
        "The countdown timer explains how fear of missing a discount shifts attention from usefulness to speed.",
        "“정가에서 얼마를 깎았느냐” echoes the opening and sets up a clearer test of value based on actual use.",
      ],
      ja: [
        "一度も履かなかった二足目の靴を例に、本当に節約になったのかを問いかけています。",
        "残り時間の表示を例に、割引を逃したくない気持ちから用途より決済を急ぐ心理を説明しています。",
        "「정가에서 얼마를 깎았느냐」で冒頭を振り返り、実際にどれだけ使ったかという判断基準を示しています。",
      ],
      zh: [
        "用从未穿过的第二双鞋引导读者思考这笔交易是否真的省钱。",
        "以促销倒计时为例，说明怕错过折扣的心理如何让人只顾赶快付款而忽略商品的用途。",
        "结尾用“정가에서 얼마를 깎았느냐”呼应开头，提出依据实际使用情况衡量商品价值的标准。",
      ],
      vi: [
        "Đôi giày thứ hai chưa từng được mang khiến người đọc tự hỏi liệu mình có thực sự tiết kiệm hay không.",
        "Đồng hồ đếm ngược cho thấy nỗi lo bỏ lỡ ưu đãi khiến người mua vội thanh toán mà quên cân nhắc công dụng.",
        "“정가에서 얼마를 깎았느냐” gợi lại mở bài và dẫn đến tiêu chí đánh giá dựa trên mức độ sử dụng thực tế.",
      ],
      id: [
        "Sepasang sepatu kedua yang tak pernah dipakai membuat pembaca mempertanyakan besarnya penghematan.",
        "Contoh hitung mundur memperlihatkan bagaimana rasa takut kehilangan diskon membuat pembeli terburu-buru membayar tanpa memikirkan kegunaan barang.",
        "“정가에서 얼마를 깎았느냐” mengingatkan pembaca pada pembuka dan mengantar pada ukuran nilai berdasarkan pemakaian nyata.",
      ],
    },
  },
] as const satisfies readonly WritingQ54Set[];
