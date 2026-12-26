# 心之桥 · 天空之城（BCEA 虚拟交流世界）

浏览器里的 3D 天空之城。访客沿八级云梯登天，每一级同意一条守则，到天门后进城：BCEA 馆（南京和华盛顿）、云端会议厅（北京）、洛杉矶交流厅、河北馆（山海关）、爱荷华馆（州议会大厦）、华盛顿馆（联合车站），还有露天的云幕影院。不用下载，电脑和手机都能进。

## 在自己电脑上打开

1. 安装 [Node.js](https://nodejs.org)
2. 在这个文件夹里运行：`npm install`，再运行 `npm start`
3. 打开 http://localhost:8080 。再开一个窗口进来，两个人走近，就能试通话。

别人用手机或其他电脑进来，需要放到有 HTTPS 的服务器上，否则浏览器不允许使用麦克风和摄像头。

## 通话规则

- 走近 6.5 米以内自动接通，越近越响；离开 8.5 米就断开。
- 墙会隔音。走进会议室，整间屋子的人都能听到你。站上云端会议厅、众议院或参议院的讲台，全场都能听到你，不算在下面的 10 个人里。
- 麦克风和摄像头进来时是关着的，由每个人自己打开。
- 声音和画面在访客之间直接传，不经过我们的服务器，也不保存。
- 每个人最多同时和 10 个人直接通话。更多人要等 T005。讲台例外：讲话的人会和全场接通，超过 10 个以后只传声音，不传画面。

## 放到网上（多人版）

代码在 GitHub 仓库 `bcea-world`，Render 从那里拿代码。往 `main` 分支推送以后，到 Render 点 Manual Deploy → Deploy latest commit，网站才会换成新的。想要推送后自动更新，在 Render 里连接 GitHub 账号。

- **Render**：`render.yaml` 已经写好（新加坡机房、免费档）。免费档 15 分钟没人就休眠，下一个人要等将近一分钟；重新部署或休眠以后，主持人上传的短片会丢。正式办活动前换成付费档，再加一块硬盘。
- **其他地方**（Railway、腾讯云、阿里云）：用 `Dockerfile`。`docker build -t bcea-world . && docker run -p 8080:8080 -e HOST_KEY=自己定的密码 bcea-world`
- **HTTPS 一定要有**，没有的话浏览器不允许使用麦克风。Render 和 Railway 自带。
- **`ICE_SERVERS`**：学校、公司和跨国网络常常不让两台电脑直接连，要有一台转发声音的服务器（TURN）。没设的时候，有些人之间会听不到。格式见 `server.mjs` 开头。
- **`HOST_KEY`**：主持人密码，在 Render 的 Environment 页面看和改。
- 讲台上的人要和全场每个人各连一次，人越多越吃他的网速。程序按最多 30 人写，还没有用真人测过这么多人。

## 主持人

启动时设一个主持人密码，再用带密码的链接进来，就能在“谁在这”里静音或请出访客：

`HOST_KEY=自己定的密码 ROOM_CODE=入场码 npm start`，主持人打开 `http://localhost:8080/#host=自己定的密码`

不要把主持人链接发给学生。

## 心之桥和双人桌

- 桥在城东边。两个人在桥头的双人桌做完一个任务，一起写一句话，两个人都点“就刻这一句”，桥上就多一块刻着名字的木板。一共 100 块，铺到哪里就能走到哪里。
- 任务和文字在 `public/js/duo.mjs`，页面上的说明在 `public/js/pair.js`。答案怎么算对也在 `duo.mjs`，服务器和网页用的是同一份。
- 木板存在数据库里：环境变量 `DATABASE_URL`（现在用的是 Neon）。没设的话，存在 `MEDIA_DIR` 里的 `planks.json`。
- 备份：打开 `/api/planks`，把整页存下来。换数据库的时候，存成 `planks.seed.json` 放在 `server.mjs` 旁边，新数据库是空的就会自动读进去。
- 有人写了不合适的话：主持人走到桥头的牌子，打开，点“拿掉这些字”。木板还在，字没有了。
- 桥的模型在 `tools/bridge`，改完跑 `SIZE=2048 N=34 python3 tools/isle/make.py bridge all`。
- 测试：`node --test test/duo.test.mjs`；两个真浏览器：`python3 test/duo_e2e.py`。

## 骑车

华盛顿岛有五个单车站。走到车旁边按 E 骑走，W 往前，A 和 D 转弯，Shift 更快，到任何一站按 E 还车，半路也可以下车。骑不进楼里。别人看得到你在骑。

## 守则

- 八条守则在 `public/content.json` 的 `rules` 里。改了文字，把 `version` 也改掉，所有人就会重新看一遍、重新同意。
- 服务器会检查：没有同意全部守则的人进不来，别人也看不到他。
- 只检查，不保存谁在什么时候同意过。需要留记录的话，要另外做，并写进知情同意书。
- 这些是活动守则，不是法律文件。招收未成年人之前请律师看一遍。

## 短片墙

一共五面：云幕影院（露天大屏）、河北馆、爱荷华馆、华盛顿馆、交流厅。点一下格子就播放，走近声音变大，走远变小。

- **最简单的上传方法**：用主持人链接进来，走到墙前按 E，在最下面选文件、写片名、点“上传”。所有人的墙马上更新。
- **给全场放**：主持人点一下，所有人从同一秒开始看，晚来的人会接上进度。
- 只收 MP4（H.264）和 WebM，默认最大 300 MB。iPhone 的 MOV 先转成 MP4。横屏竖屏都可以。
- 没设 `HOST_KEY` 就不能上传。普通访客看不到上传按钮，服务器也会拒绝。
- 片子存在服务器的 `media/` 文件夹。可以改：`MEDIA_DIR=路径 MAX_VIDEO_MB=300 MAX_MEDIA_MB=5000`。记得备份这个文件夹。
- 视频由你的服务器发给每个访客，人多时要看服务器流量。
- 片子里有学生的，先拿到本人同意；未成年人还要家长同意。
- 不想用上传：把 MP4 放进 `public/videos/`，在 `content.json` 的 `walls.films` 加一条 `{"id":"my-film","wall":"plaza","zh":"片名","en":"Title","file":"videos/my-film.mp4"}`。`wall` 可以写 plaza、hebei、iowa、bonding 或 all。
- BCEA 馆里的资料片：在 `library` 那一条的 `file` 写 `videos/文件名.mp4`。现在点开是 YouTube，在中国大陆可能打不开。

## 画面和字体

- 首页的大标题立在城的后面，会被屋顶挡住一部分。文字在 `public/js/main.js` 开头的 `title`。
- 标题和招牌用思源宋体（SIL 开源字体授权，可以商用），只保留了用到的字，文件在 `public/fonts/city.woff2`。标题里加了新字以后，运行 `python3 tools/make_font.py` 重新生成；不运行也能显示，只是新字会换成系统宋体。
- 光线、天空颜色在 `public/js/scene.js`，电影感和漫画效果在 `public/js/comic.js`。手机上不开辉光，省电。
- “去哪里”会升到空中，点楼上的标签就降落。

## BCEA 标志

所有标志都来自一个文件：`public/logo.png`（透明底，1024×1024）。现在这张是从官网截图处理出来的，有原始设计文件的话直接替换，整个城都会跟着变。

## 你能自己改的

- 会议厅大屏幕上的议题：`content.json` 的 `topic`。

- 展台、资料、迎宾员、话题卡的文字：`public/content.json`。带 `review` 的地方要你确认，这些备注不会显示在画面上。
- 每座宫殿的外形和室内：`public/js/palaces.js`；雕塑、灯笼、夜景：`public/js/culture.js`；墙上自动播放的动态短片：`public/js/wall.js`
- 云端会议厅是用 Blender 做的模型：`tools/hall/`（`model.py` 形状、`textures.py` 花纹、`make.py` 灯光和烘焙）。改完运行 `python3 tools/hall/make.py all`，会写出 `public/models/` 里的三个文件。屏幕上的字、名牌和 logo 仍在 `public/js/halls.js`。模型打不开时，会自动显示原来的简单版本
- 河北馆三层楼里的东西：`public/js/hebei.js`；站队的题目：`content.json` 的 `votes`（`hebei-2` 是河北馆二层，`townhall` 是爱荷华岛县法院议事厅）
- 爱荷华岛：房子、室内和车是 Blender 做的，在 `tools/iowa/`（`model.py` 形状、`textures.py` 花纹、`light.py` 灯），两座岛共用 `tools/isle/`。改完运行 `SIZE=3072 python3 tools/isle/make.py iowa all`，约半小时；想先看几张图就把 `all` 换成 `look`；玉米地、云、风车、招牌、旗子和萤火虫在 `public/js/isle.js`；传送门在 `public/js/portal.js`；位置在 `public/js/layout.mjs` 的 `TOWN` 和 `IOWA`。岛只在有人走近传送门时才下载
- 每栋能走进去的房子，里面的隔墙和门洞都在 `layout.mjs` 的 `PLAN`。改一处，网页里的碰撞和 Blender 里的墙一起变
- 华盛顿岛：`tools/dc/`（同上，把 `iowa` 换成 `dc`）、`public/js/mall.js`（街道、树、国旗、招牌）、`layout.mjs` 的 `DC`。两座岛共用的地面、水、云在 `public/js/land.js`
- 华盛顿岛照实的：国会、华盛顿纪念碑、林肯纪念堂、白宫、最高法院、国会图书馆、潮汐湖彼此的方位；宾夕法尼亚大道的斜向和路中间的双向自行车道；国家档案馆、老邮局、联邦三角在它南侧；圆厅的八幅画、三十六扇窗和顶上的壁画，参议院一百张桌子，林肯纪念堂三十六根柱子，五十面旗，九把椅子。简化或挪动的：距离缩短了很多，唐人街、熊猫、联排屋挪近了；国会只留了圆厅、雕像厅、两个会场、一间会议室和总统室，雕像厅真的是半圆形；圆厅那圈灰色的画和雕像只是示意；其余办公楼是按当地常见样式做的，不是某一栋
- 圆厅八幅画和穹顶壁画的图片（`public/images/art-*.webp`）取自国会建筑师办公室网站（Architect of the Capitol，aoc.gov），属公有领域，用于教育，展示时请保留出处。不要用在广告或让人以为国会认可本项目的地方
- “法案怎么变成法律”的文字、选项和结局：`content.json` 的 `bill`；步骤：`public/js/bill.js`
- 爱荷华岛照着马斯卡廷（Muscatine, Iowa）做。照实的：河、铁路、第二街、县法院、观景台和公路桥的方位，邦尼路 2911 号的外观和进门半层楼梯。简化的：距离、河宽、店名、餐馆、高中、农场，以及友谊屋的室内摆设
- 街上的居民：走哪条路线、停多久、手里拿什么，在 `layout.mjs` 的 `FOLK`；他们说的话在 `content.json` 的 `greeters`；动作在 `public/js/folk.js`。每个人的屏幕上各走各的，不同步
- 指路牌立在哪里、指向哪里：`layout.mjs` 里 `IOWA.guides`。停车标志、路名牌、灯柱旗子上的字：`isle.js` 的 `street()`
- 店面不用真实品牌的标志。介绍牌里可以写真实店名；要用标志，先拿到对方书面同意
- 主持人在“谁在这”里可以点“把大家带到我这里”，所有人会一起传送过去
- 位置、房间大小、楼层和楼梯：`public/js/layout.mjs`（楼上的人 z 坐标加 1000，再上一层再加 1000）
- 改完运行 `npm test`，会检查每个地方是不是都走得到。

## 协作循环

| 谁 | 负责 |
|---|---|
| Claude Opus 5.6 | 结构、3D 画面、文字、难题、审查 GPT 的代码 |
| GPT-6.2 Sol | 写功能（T001、T004、T005、T006） |
| GPT-6.3 Astra | 和 Claude 各写一份服务器方案（T002） |
| GPT-6 Luna | 整理两份方案的分歧 |
| Junlong | 中国测试、照片和授权、批准 |

`python3 loop.py doctor` 检查工具，`run` 开始，`status` 看进度，`approve T001` 通过，`reject T001 "要改什么"` 退回。

3D 用的是 three.js（MIT 授权）。画面都是为 BCEA 新画的。
