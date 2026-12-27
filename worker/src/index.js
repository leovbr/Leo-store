// Trigger Cloudflare Worker redeployment: public review purchase metadata.
import webpush from "web-push";
const ALLOWED_ORIGIN = "https://leovbr.github.io";

// Public Supabase key is intended for browser/server public-data access.
// Security comes from server-side validation, RLS, and never exposing a service-role key.
const SUPABASE_URL = "https://tvdbrqskvuukxvqaqjom.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_2f-IadmcnaYzoCb_8Iko0w_pFp9u8eF";

const MIDTRANS_SANDBOX_URL = "https://app.sandbox.midtrans.com/snap/v1/transactions";

// Sandbox-only fulfillment simulation. Change this together with the Midtrans endpoints before Production.
const MIDTRANS_ENVIRONMENT = "sandbox";

const CATALOG = [{"id":"mobile-legends","name":"Mobile Legends","publisher":"Moonton","denominations":[{"id":"ml-first-100","amount":"100 (50+50) Diamonds - First Top Up","price":14619,"category":"🤩 First Top Up (Double Diamonds)"},{"id":"ml-first-300","amount":"300 (150+150) Diamonds - First Top Up","price":43742,"category":"🤩 First Top Up (Double Diamonds)"},{"id":"ml-first-500","amount":"500 (250+250) Diamonds - First Top Up","price":72641,"category":"🤩 First Top Up (Double Diamonds)"},{"id":"ml-first-1000","amount":"1000 (500+500) Diamonds - First Top Up","price":147486,"category":"🤩 First Top Up (Double Diamonds)"},{"id":"ml-weekly-elite","amount":"Weekly Elite Pack","price":14619,"category":"🔥 Special Items"},{"id":"ml-weekly","amount":"Weekly Diamond Pass","price":28002,"category":"🔥 Special Items"},{"id":"ml-weekly-2","amount":"2x Weekly Diamond Pass","price":64556,"category":"🔥 Special Items"},{"id":"ml-monthly-epic-special","amount":"Monthly Epic Pack","price":72230,"category":"🔥 Special Items"},{"id":"ml-weekly-3","amount":"3x Weekly Diamond Pass","price":96833,"category":"🔥 Special Items"},{"id":"ml-weekly-4","amount":"4x Weekly Diamond Pass","price":129111,"category":"🔥 Special Items"},{"id":"ml-twilight","amount":"Twilight Pass","price":144794,"category":"🔥 Special Items"},{"id":"ml-weekly-5","amount":"5x Weekly Diamond Pass","price":161389,"category":"🔥 Special Items"},{"id":"ml-5","amount":"5 (5+0) Diamonds","price":1629,"category":"✨ Top Up Diamonds"},{"id":"ml-11","amount":"11 (10+1) Diamonds","price":3253,"category":"✨ Top Up Diamonds"},{"id":"ml-10","amount":"10 (9+1) Diamonds","price":3377,"category":"✨ Top Up Diamonds"},{"id":"ml-12","amount":"12 (11+1) Diamonds","price":3982,"category":"✨ Top Up Diamonds"},{"id":"ml-14","amount":"14 (13+1) Diamonds","price":4367,"category":"✨ Top Up Diamonds"},{"id":"ml-15","amount":"15 (15+0) Diamonds","price":5066,"category":"✨ Top Up Diamonds"},{"id":"ml-19","amount":"19 (17+2) Diamonds","price":6192,"category":"✨ Top Up Diamonds"},{"id":"ml-22","amount":"22 (20+2) Diamonds","price":6505,"category":"✨ Top Up Diamonds"},{"id":"ml-20","amount":"20 (18+2) Diamonds","price":6754,"category":"✨ Top Up Diamonds"},{"id":"ml-28","amount":"28 (25+3) Diamonds","price":9094,"category":"✨ Top Up Diamonds"},{"id":"ml-30","amount":"30 (28+2) Diamonds","price":10131,"category":"✨ Top Up Diamonds"},{"id":"ml-34","amount":"34 (31+3) Diamonds","price":11340,"category":"✨ Top Up Diamonds"},{"id":"ml-35","amount":"35 (32+3) Diamonds","price":11891,"category":"✨ Top Up Diamonds"},{"id":"ml-36","amount":"36 (33+3) Diamonds","price":11945,"category":"✨ Top Up Diamonds"},{"id":"ml-42","amount":"42 (38+4) Diamonds","price":13148,"category":"✨ Top Up Diamonds"},{"id":"ml-44","amount":"44 (40+4 )Diamonds","price":13580,"category":"✨ Top Up Diamonds"},{"id":"ml-45","amount":"45 (42+3) Diamonds","price":14764,"category":"✨ Top Up Diamonds"},{"id":"ml-46","amount":"46 (42+4) Diamonds","price":15322,"category":"✨ Top Up Diamonds"},{"id":"ml-56","amount":"56 (51+5) Diamonds","price":16471,"category":"✨ Top Up Diamonds"},{"id":"ml-54","amount":"54 (49+5) Diamonds","price":16957,"category":"✨ Top Up Diamonds"},{"id":"ml-59","amount":"59 (53+6) Diamonds","price":17972,"category":"✨ Top Up Diamonds"},{"id":"ml-55","amount":"55 (50+5) Diamonds","price":18604,"category":"✨ Top Up Diamonds"},{"id":"ml-64","amount":"64 (58+6) Diamonds","price":19661,"category":"✨ Top Up Diamonds"},{"id":"ml-60","amount":"60 (55+5) Diamonds","price":19908,"category":"✨ Top Up Diamonds"},{"id":"ml-70","amount":"70 (64+6) Diamonds","price":21787,"category":"✨ Top Up Diamonds"},{"id":"ml-71","amount":"71 (64+7) Diamonds","price":21954,"category":"✨ Top Up Diamonds"},{"id":"ml-86","amount":"86 (78+8) Diamonds","price":22021,"category":"✨ Top Up Diamonds"},{"id":"ml-67","amount":"67 (62+5) Diamonds","price":22117,"category":"✨ Top Up Diamonds"},{"id":"ml-74","amount":"74 (67+7) Diamonds","price":23038,"category":"✨ Top Up Diamonds"},{"id":"ml-85","amount":"85 (77+8) Diamonds","price":25960,"category":"✨ Top Up Diamonds"},{"id":"ml-88","amount":"88 (80+8) Diamonds","price":27159,"category":"✨ Top Up Diamonds"},{"id":"ml-89","amount":"89 (81+8) Diamonds","price":28344,"category":"✨ Top Up Diamonds"},{"id":"ml-92","amount":"92 (84+8) Diamonds","price":28755,"category":"✨ Top Up Diamonds"},{"id":"ml-98","amount":"98 (89+9) Diamonds","price":30536,"category":"✨ Top Up Diamonds"},{"id":"ml-100","amount":"100 (91+9) Diamonds","price":31025,"category":"✨ Top Up Diamonds"},{"id":"ml-112-a","amount":"112 (102+10) Diamonds","price":32937,"category":"✨ Top Up Diamonds"},{"id":"ml-110","amount":"110 (100+10) Diamonds","price":34518,"category":"✨ Top Up Diamonds"},{"id":"ml-112-b","amount":"112 (101+11) Diamonds","price":35007,"category":"✨ Top Up Diamonds"},{"id":"ml-113","amount":"113 (102+11) Diamonds","price":35054,"category":"✨ Top Up Diamonds"},{"id":"ml-116","amount":"116 (105+11) Diamonds","price":36132,"category":"✨ Top Up Diamonds"},{"id":"ml-129","amount":"129 (117+12) Diamonds","price":39539,"category":"✨ Top Up Diamonds"},{"id":"ml-128","amount":"128 (116+12) Diamonds","price":40114,"category":"✨ Top Up Diamonds"},{"id":"ml-140","amount":"140 (127+13) Diamonds","price":43572,"category":"✨ Top Up Diamonds"},{"id":"ml-172","amount":"172 (156+16) Diamonds","price":43891,"category":"✨ Top Up Diamonds"},{"id":"ml-148","amount":"148 (134+14) Diamonds","price":45730,"category":"✨ Top Up Diamonds"},{"id":"ml-170","amount":"170 (154+16) Diamonds","price":51469,"category":"✨ Top Up Diamonds"},{"id":"ml-176","amount":"176 (160+16) Diamonds","price":54318,"category":"✨ Top Up Diamonds"},{"id":"ml-165","amount":"165 (150+15) Diamonds","price":55617,"category":"✨ Top Up Diamonds"},{"id":"ml-223","amount":"223 (203+20) Diamonds","price":65671,"category":"✨ Top Up Diamonds"},{"id":"ml-257","amount":"257 (234+23) Diamonds","price":65687,"category":"✨ Top Up Diamonds"},{"id":"ml-222","amount":"222 (200+22) Diamonds","price":68442,"category":"✨ Top Up Diamonds"},{"id":"ml-240","amount":"240 (217+23) Diamonds","price":72726,"category":"✨ Top Up Diamonds"},{"id":"ml-241","amount":"241 (218+23) Diamonds","price":73422,"category":"✨ Top Up Diamonds"},{"id":"ml-monthly-epic-diamond","amount":"Monthly Epic Pack","price":84795,"category":"✨ Top Up Diamonds"},{"id":"ml-278","amount":"278 (253+25) Diamonds","price":84985,"category":"✨ Top Up Diamonds"},{"id":"ml-277","amount":"277 (250+27) Diamonds","price":85269,"category":"✨ Top Up Diamonds"},{"id":"ml-284-a","amount":"284 (257+27) Diamonds","price":86306,"category":"✨ Top Up Diamonds"},{"id":"ml-284-b","amount":"284 (254+30) Diamonds","price":87377,"category":"✨ Top Up Diamonds"},{"id":"ml-296","amount":"296 (256+40) Diamonds","price":90044,"category":"✨ Top Up Diamonds"},{"id":"ml-275","amount":"275 (250+25) Diamonds","price":92629,"category":"✨ Top Up Diamonds"},{"id":"ml-305","amount":"305 (276+29) Diamonds","price":93082,"category":"✨ Top Up Diamonds"},{"id":"ml-336","amount":"336 (303+33) Diamonds","price":98606,"category":"✨ Top Up Diamonds"},{"id":"ml-355","amount":"355 (317+38) Diamonds","price":109256,"category":"✨ Top Up Diamonds"},{"id":"ml-370","amount":"370 (333+37) Diamonds","price":113449,"category":"✨ Top Up Diamonds"},{"id":"ml-384","amount":"384 (346+38) Diamonds","price":116516,"category":"✨ Top Up Diamonds"},{"id":"ml-406","amount":"406 (366+40) Diamonds","price":123355,"category":"✨ Top Up Diamonds"},{"id":"ml-408","amount":"408 (367+41) Diamonds","price":123802,"category":"✨ Top Up Diamonds"},{"id":"ml-429","amount":"429 (383+46) Diamonds","price":131088,"category":"✨ Top Up Diamonds"},{"id":"ml-514","amount":"514 (468+46) Diamonds","price":131373,"category":"✨ Top Up Diamonds"},{"id":"ml-600","amount":"600 (546+54) Diamonds","price":153394,"category":"✨ Top Up Diamonds"},{"id":"ml-518","amount":"518 (467+51) Diamonds","price":157834,"category":"✨ Top Up Diamonds"},{"id":"ml-570","amount":"570 (504+66) Diamonds","price":164280,"category":"✨ Top Up Diamonds"},{"id":"ml-554","amount":"554 (500+54) Diamonds","price":168125,"category":"✨ Top Up Diamonds"},{"id":"ml-568","amount":"568 (503+65) Diamonds","price":168933,"category":"✨ Top Up Diamonds"},{"id":"ml-571","amount":"571 (505+66) Diamonds","price":169970,"category":"✨ Top Up Diamonds"},{"id":"ml-706","amount":"706 (625+81) Diamonds","price":175076,"category":"✨ Top Up Diamonds"},{"id":"ml-565","amount":"565 (500+65) Diamonds","price":186793,"category":"✨ Top Up Diamonds"},{"id":"ml-716-a","amount":"716 (637+79) Diamonds","price":214663,"category":"✨ Top Up Diamonds"},{"id":"ml-716-b","amount":"716 (633+83) Diamonds","price":218511,"category":"✨ Top Up Diamonds"},{"id":"ml-878","amount":"878 (781+97) Diamonds","price":218966,"category":"✨ Top Up Diamonds"},{"id":"ml-750","amount":"750 (668+82) Diamonds","price":224383,"category":"✨ Top Up Diamonds"},{"id":"ml-790","amount":"790 (703+87) Diamonds","price":237458,"category":"✨ Top Up Diamonds"},{"id":"ml-963","amount":"963 (859+104) Diamonds","price":240762,"category":"✨ Top Up Diamonds"},{"id":"ml-875","amount":"875 (774+101) Diamonds","price":258973,"category":"✨ Top Up Diamonds"},{"id":"ml-874","amount":"874 (779+95) Diamonds","price":262354,"category":"✨ Top Up Diamonds"},{"id":"ml-1050","amount":"1050 (937+113) Diamonds","price":262857,"category":"✨ Top Up Diamonds"},{"id":"ml-966","amount":"966 (836+130) Diamonds","price":290606,"category":"✨ Top Up Diamonds"},{"id":"ml-1220","amount":"1220 (1093+127) Diamonds","price":306448,"category":"✨ Top Up Diamonds"},{"id":"ml-1067","amount":"1067 (953+114) Diamonds","price":317799,"category":"✨ Top Up Diamonds"},{"id":"ml-1048","amount":"1048 (936+112) Diamonds","price":318062,"category":"✨ Top Up Diamonds"},{"id":"ml-1084","amount":"1084 (940+144) Diamonds","price":326780,"category":"✨ Top Up Diamonds"},{"id":"ml-1163","amount":"1163 (1007+156) Diamonds","price":329000,"category":"✨ Top Up Diamonds"},{"id":"ml-1136","amount":"1136 (1006+130) Diamonds","price":337866,"category":"✨ Top Up Diamonds"},{"id":"ml-1192","amount":"1192 (1010+182) Diamonds","price":339939,"category":"✨ Top Up Diamonds"},{"id":"ml-1412","amount":"1412 (1250+162) Diamonds","price":350152,"category":"✨ Top Up Diamonds"},{"id":"ml-1155","amount":"1155 (1000+155) Diamonds","price":374543,"category":"✨ Top Up Diamonds"},{"id":"ml-1358","amount":"1358 (1206+152) Diamonds","price":409583,"category":"✨ Top Up Diamonds"},{"id":"ml-1669","amount":"1669 (1484+185) Diamonds","price":415838,"category":"✨ Top Up Diamonds"},{"id":"ml-1446","amount":"1446 (1252+194) Diamonds","price":435753,"category":"✨ Top Up Diamonds"},{"id":"ml-1506","amount":"1506 (1339+167) Diamonds","price":447676,"category":"✨ Top Up Diamonds"},{"id":"ml-1704","amount":"1704 (1509+195) Diamonds","price":506799,"category":"✨ Top Up Diamonds"},{"id":"ml-2195","amount":"2195 (1860+335) Diamonds","price":522498,"category":"✨ Top Up Diamonds"},{"id":"ml-1770","amount":"1770 (1500+270) Diamonds","price":539004,"category":"✨ Top Up Diamonds"},{"id":"ml-1765","amount":"1765 (1500+265) Diamonds","price":560185,"category":"✨ Top Up Diamonds"},{"id":"ml-2010","amount":"2010 (1708+302) Diamonds","price":562918,"category":"✨ Top Up Diamonds"},{"id":"ml-2539","amount":"2539 (2172+367) Diamonds","price":610278,"category":"✨ Top Up Diamonds"},{"id":"ml-2398","amount":"2398 (2015+383) Diamonds","price":657998,"category":"✨ Top Up Diamonds"},{"id":"ml-2380","amount":"2380 (2041+339) Diamonds","price":675999,"category":"✨ Top Up Diamonds"},{"id":"ml-2901","amount":"2901 (2485+416) Diamonds","price":697573,"category":"✨ Top Up Diamonds"},{"id":"ml-2578","amount":"2578 (2211+367) Diamonds","price":731851,"category":"✨ Top Up Diamonds"},{"id":"ml-2855","amount":"2855 (2461+394) Diamonds","price":820088,"category":"✨ Top Up Diamonds"},{"id":"ml-3005","amount":"3005 (2525+480) Diamonds","price":849848,"category":"✨ Top Up Diamonds"},{"id":"ml-3688","amount":"3688 (3099+589) Diamonds","price":871676,"category":"✨ Top Up Diamonds"},{"id":"ml-2976","amount":"2976 (2501+475) Diamonds","price":873994,"category":"✨ Top Up Diamonds"},{"id":"ml-2975","amount":"2975 (2500+475) Diamonds","price":878373,"category":"✨ Top Up Diamonds"},{"id":"ml-3146","amount":"3146 (2714+432) Diamonds","price":900783,"category":"✨ Top Up Diamonds"},{"id":"ml-3423","amount":"3423 (2964+459) Diamonds","price":992296,"category":"✨ Top Up Diamonds"},{"id":"ml-3606","amount":"3606 (3030+576) Diamonds","price":1019817,"category":"✨ Top Up Diamonds"},{"id":"ml-4394","amount":"4394 (3724+670) Diamonds","price":1046752,"category":"✨ Top Up Diamonds"},{"id":"ml-3738","amount":"3738 (3247+491) Diamonds","price":1080871,"category":"✨ Top Up Diamonds"},{"id":"ml-4020","amount":"4020 (3416+604) Diamonds","price":1125835,"category":"✨ Top Up Diamonds"},{"id":"ml-5532","amount":"5532 (4649+883) Diamonds","price":1316673,"category":"✨ Top Up Diamonds"},{"id":"ml-4830","amount":"4830 (4003+827) Diamonds","price":1350848,"category":"✨ Top Up Diamonds"},{"id":"ml-4810","amount":"4810 (4008+802) Diamonds","price":1359756,"category":"✨ Top Up Diamonds"},{"id":"ml-4856","amount":"4856 (4027+829) Diamonds","price":1376588,"category":"✨ Top Up Diamonds"},{"id":"ml-4958","amount":"4958 (4252+706) Diamonds","price":1390966,"category":"✨ Top Up Diamonds"},{"id":"ml-5052","amount":"5052 (4203+849) Diamonds","price":1419373,"category":"✨ Top Up Diamonds"},{"id":"ml-6238","amount":"6238 (5274+964) Diamonds","price":1491748,"category":"✨ Top Up Diamonds"},{"id":"ml-5398","amount":"5398 (4506+892) Diamonds","price":1519780,"category":"✨ Top Up Diamonds"},{"id":"ml-6042","amount":"6042 (5035+1007) Diamonds","price":1645194,"category":"✨ Top Up Diamonds"},{"id":"ml-5966","amount":"5966 (5009+957) Diamonds","price":1688713,"category":"✨ Top Up Diamonds"},{"id":"ml-6030","amount":"6030 (5124+906) Diamonds","price":1688753,"category":"✨ Top Up Diamonds"},{"id":"ml-6012","amount":"6012 (5010+1002) Diamonds","price":1699695,"category":"✨ Top Up Diamonds"},{"id":"ml-6000","amount":"6000 (5000+1000) Diamonds","price":1789352,"category":"✨ Top Up Diamonds"},{"id":"ml-7727","amount":"7727 (6509+1218) Diamonds","price":1839170,"category":"✨ Top Up Diamonds"},{"id":"ml-6840","amount":"6840 (5711+1129) Diamonds","price":1913765,"category":"✨ Top Up Diamonds"},{"id":"ml-7210","amount":"7210 (6044+1166) Diamonds","price":2040197,"category":"✨ Top Up Diamonds"},{"id":"ml-7685","amount":"7685 (6464+1221) Diamonds","price":2170935,"category":"✨ Top Up Diamonds"},{"id":"ml-7502","amount":"7502 (6252+1250) Diamonds","price":2180873,"category":"✨ Top Up Diamonds"},{"id":"ml-9288","amount":"9288 (7740+1548) Diamonds","price":2186441,"category":"✨ Top Up Diamonds"},{"id":"ml-8040","amount":"8040 (6832+1208) Diamonds","price":2251670,"category":"✨ Top Up Diamonds"},{"id":"ml-8850","amount":"8850 (7419+1431) Diamonds","price":2476682,"category":"✨ Top Up Diamonds"},{"id":"ml-9660","amount":"9660 (8006+1654) Diamonds","price":2701695,"category":"✨ Top Up Diamonds"},{"id":"ml-10050","amount":"10050 (8540+1510) Diamonds","price":2814587,"category":"✨ Top Up Diamonds"},{"id":"ml-12976","amount":"12976 (10839+2137) Diamonds","price":3058116,"category":"✨ Top Up Diamonds"},{"id":"ml-14820","amount":"14820 (12389+2431) Diamonds","price":3503113,"category":"✨ Top Up Diamonds"},{"id":"ml-14490","amount":"14490 (12009+2481) Diamonds","price":4052542,"category":"✨ Top Up Diamonds"},{"id":"ml-18576","amount":"18576 (15480+3096) Diamonds","price":4372881,"category":"✨ Top Up Diamonds"},{"id":"ml-16080","amount":"16080 (13664+2416) Diamonds","price":4503339,"category":"✨ Top Up Diamonds"},{"id":"ml-20100","amount":"20100 (17080+3020) Diamonds","price":5629174,"category":"✨ Top Up Diamonds"},{"id":"ml-27864","amount":"27864 (23220+4644) Diamonds","price":6559321,"category":"✨ Top Up Diamonds"}]},{"id":"free-fire","name":"Free Fire","publisher":"Garena","denominations":[{"id":"ff-membership-weekly","amount":"Member Mingguan","price":30067,"category":"Membership"},{"id":"ff-bp-card","amount":"BP Card","price":45071,"category":"Membership"},{"id":"ff-membership-monthly","amount":"Member Bulanan","price":90130,"category":"Membership"},{"id":"ff-5","amount":"5 Diamonds","price":976,"category":"✨ Top Up Instant"},{"id":"ff-12","amount":"12 Diamonds","price":1951,"category":"✨ Top Up Instant"},{"id":"ff-15","amount":"15 Diamonds","price":2928,"category":"✨ Top Up Instant"},{"id":"ff-20","amount":"20 Diamonds","price":3904,"category":"✨ Top Up Instant"},{"id":"ff-25","amount":"25 Diamonds","price":4880,"category":"✨ Top Up Instant"},{"id":"ff-30","amount":"30 Diamonds","price":5856,"category":"✨ Top Up Instant"},{"id":"ff-50","amount":"50 Diamonds","price":7802,"category":"✨ Top Up Instant"},{"id":"ff-55","amount":"55 Diamonds","price":8778,"category":"✨ Top Up Instant"},{"id":"ff-70","amount":"70 Diamonds","price":9752,"category":"✨ Top Up Instant"},{"id":"ff-75","amount":"75 Diamonds","price":10728,"category":"✨ Top Up Instant"},{"id":"ff-80","amount":"80 Diamonds","price":11704,"category":"✨ Top Up Instant"},{"id":"ff-90","amount":"90 Diamonds","price":13656,"category":"✨ Top Up Instant"},{"id":"ff-95","amount":"95 Diamonds","price":14632,"category":"✨ Top Up Instant"},{"id":"ff-100","amount":"100 Diamonds","price":15608,"category":"✨ Top Up Instant"},{"id":"ff-120","amount":"120 Diamonds","price":17554,"category":"✨ Top Up Instant"},{"id":"ff-140","amount":"140 Diamonds","price":19503,"category":"✨ Top Up Instant"},{"id":"ff-145","amount":"145 Diamonds","price":20479,"category":"✨ Top Up Instant"},{"id":"ff-160","amount":"160 Diamonds","price":23407,"category":"✨ Top Up Instant"},{"id":"ff-170","amount":"170 Diamonds","price":25358,"category":"✨ Top Up Instant"},{"id":"ff-190","amount":"190 Diamonds","price":27306,"category":"✨ Top Up Instant"},{"id":"ff-180","amount":"180 Diamonds","price":27310,"category":"✨ Top Up Instant"},{"id":"ff-210","amount":"210 Diamonds","price":29255,"category":"✨ Top Up Instant"},{"id":"ff-260","amount":"260 Diamonds","price":37057,"category":"✨ Top Up Instant"},{"id":"ff-250","amount":"250 Diamonds","price":37062,"category":"✨ Top Up Instant"},{"id":"ff-280","amount":"280 Diamonds","price":39006,"category":"✨ Top Up Instant"},{"id":"ff-300","amount":"300 Diamonds","price":42910,"category":"✨ Top Up Instant"},{"id":"ff-355","amount":"355 Diamonds","price":48757,"category":"✨ Top Up Instant"},{"id":"ff-360","amount":"360 Diamonds","price":49733,"category":"✨ Top Up Instant"},{"id":"ff-375","amount":"375 Diamonds","price":52661,"category":"✨ Top Up Instant"},{"id":"ff-405","amount":"405 Diamonds","price":56555,"category":"✨ Top Up Instant"},{"id":"ff-425","amount":"425 Diamonds","price":58509,"category":"✨ Top Up Instant"},{"id":"ff-475","amount":"475 Diamonds","price":66311,"category":"✨ Top Up Instant"},{"id":"ff-495","amount":"495 Diamonds","price":68260,"category":"✨ Top Up Instant"},{"id":"ff-500","amount":"500 Diamonds","price":69236,"category":"✨ Top Up Instant"},{"id":"ff-512","amount":"512 Diamonds","price":71187,"category":"✨ Top Up Instant"},{"id":"ff-520","amount":"520 Diamonds","price":73139,"category":"✨ Top Up Instant"},{"id":"ff-545","amount":"545 Diamonds","price":76061,"category":"✨ Top Up Instant"},{"id":"ff-565","amount":"565 Diamonds","price":78012,"category":"✨ Top Up Instant"},{"id":"ff-600","amount":"600 Diamonds","price":84843,"category":"✨ Top Up Instant"},{"id":"ff-635","amount":"635 Diamonds","price":87763,"category":"✨ Top Up Instant"},{"id":"ff-645","amount":"645 Diamonds","price":89715,"category":"✨ Top Up Instant"},{"id":"ff-655","amount":"655 Diamonds","price":91666,"category":"✨ Top Up Instant"},{"id":"ff-720","amount":"720 Diamonds","price":97514,"category":"✨ Top Up Instant"},{"id":"ff-725","amount":"725 Diamonds","price":98490,"category":"✨ Top Up Instant"},{"id":"ff-740","amount":"740 Diamonds","price":101417,"category":"✨ Top Up Instant"},{"id":"ff-770","amount":"770 Diamonds","price":105315,"category":"✨ Top Up Instant"},{"id":"ff-790","amount":"790 Diamonds","price":107266,"category":"✨ Top Up Instant"},{"id":"ff-800","amount":"800 Diamonds","price":109218,"category":"✨ Top Up Instant"},{"id":"ff-860","amount":"860 Diamonds","price":117017,"category":"✨ Top Up Instant"},{"id":"ff-930","amount":"930 Diamonds","price":126769,"category":"✨ Top Up Instant"},{"id":"ff-1000","amount":"1000 Diamonds","price":136520,"category":"✨ Top Up Instant"},{"id":"ff-1050","amount":"1050 Diamonds","price":144321,"category":"✨ Top Up Instant"},{"id":"ff-1075","amount":"1075 Diamonds","price":146271,"category":"✨ Top Up Instant"},{"id":"ff-1080","amount":"1080 Diamonds","price":147246,"category":"✨ Top Up Instant"},{"id":"ff-1200","amount":"1200 Diamonds","price":164800,"category":"✨ Top Up Instant"},{"id":"ff-1215","amount":"1215 Diamonds","price":165773,"category":"✨ Top Up Instant"},{"id":"ff-1300","amount":"1300 Diamonds","price":178453,"category":"✨ Top Up Instant"},{"id":"ff-1450","amount":"1450 Diamonds","price":195026,"category":"✨ Top Up Instant"},{"id":"ff-1440","amount":"1440 Diamonds","price":195027,"category":"✨ Top Up Instant"},{"id":"ff-1490","amount":"1490 Diamonds","price":202833,"category":"✨ Top Up Instant"},{"id":"ff-1510","amount":"1510 Diamonds","price":204779,"category":"✨ Top Up Instant"},{"id":"ff-1580","amount":"1580 Diamonds","price":214531,"category":"✨ Top Up Instant"},{"id":"ff-1800","amount":"1800 Diamonds","price":245737,"category":"✨ Top Up Instant"},{"id":"ff-1875","amount":"1875 Diamonds","price":253535,"category":"✨ Top Up Instant"},{"id":"ff-1975","amount":"1975 Diamonds","price":269141,"category":"✨ Top Up Instant"},{"id":"ff-2005","amount":"2005 Diamonds","price":273039,"category":"✨ Top Up Instant"},{"id":"ff-2020","amount":"2020 Diamonds","price":275966,"category":"✨ Top Up Instant"},{"id":"ff-2100","amount":"2100 Diamonds","price":285716,"category":"✨ Top Up Instant"},{"id":"ff-2180","amount":"2180 Diamonds","price":292540,"category":"✨ Top Up Instant"},{"id":"ff-2160","amount":"2160 Diamonds","price":292540,"category":"✨ Top Up Instant"},{"id":"ff-2200","amount":"2200 Diamonds","price":296443,"category":"✨ Top Up Instant"},{"id":"ff-2210","amount":"2210 Diamonds","price":298395,"category":"✨ Top Up Instant"},{"id":"ff-2225","amount":"2225 Diamonds","price":301322,"category":"✨ Top Up Instant"},{"id":"ff-2280","amount":"2280 Diamonds","price":308147,"category":"✨ Top Up Instant"},{"id":"ff-2350","amount":"2350 Diamonds","price":317897,"category":"✨ Top Up Instant"},{"id":"ff-2355","amount":"2355 Diamonds","price":318873,"category":"✨ Top Up Instant"},{"id":"ff-2400","amount":"2400 Diamonds","price":323746,"category":"✨ Top Up Instant"},{"id":"ff-2575","amount":"2575 Diamonds","price":349103,"category":"✨ Top Up Instant"},{"id":"ff-2720","amount":"2720 Diamonds","price":369582,"category":"✨ Top Up Instant"},{"id":"ff-2750","amount":"2750 Diamonds","price":371527,"category":"✨ Top Up Instant"},{"id":"ff-3000","amount":"3000 Diamonds","price":405660,"category":"✨ Top Up Instant"},{"id":"ff-3310","amount":"3310 Diamonds","price":447587,"category":"✨ Top Up Instant"},{"id":"ff-3640","amount":"3640 Diamonds","price":487565,"category":"✨ Top Up Instant"},{"id":"ff-3675","amount":"3675 Diamonds","price":494396,"category":"✨ Top Up Instant"},{"id":"ff-3800","amount":"3800 Diamonds","price":510972,"category":"✨ Top Up Instant"},{"id":"ff-4000","amount":"4000 Diamonds","price":537298,"category":"✨ Top Up Instant"},{"id":"ff-4050","amount":"4050 Diamonds","price":545099,"category":"✨ Top Up Instant"},{"id":"ff-4340","amount":"4340 Diamonds","price":586057,"category":"✨ Top Up Instant"},{"id":"ff-4450","amount":"4450 Diamonds","price":598734,"category":"✨ Top Up Instant"},{"id":"ff-4720","amount":"4720 Diamonds","price":634811,"category":"✨ Top Up Instant"},{"id":"ff-4800","amount":"4800 Diamonds","price":648468,"category":"✨ Top Up Instant"},{"id":"ff-4850","amount":"4850 Diamonds","price":656269,"category":"✨ Top Up Instant"},{"id":"ff-5500","amount":"5500 Diamonds","price":740125,"category":"✨ Top Up Instant"},{"id":"ff-5600","amount":"5600 Diamonds","price":753778,"category":"✨ Top Up Instant"},{"id":"ff-6000","amount":"6000 Diamonds","price":807409,"category":"✨ Top Up Instant"},{"id":"ff-6480","amount":"6480 Diamonds","price":872748,"category":"✨ Top Up Instant"},{"id":"ff-6550","amount":"6550 Diamonds","price":879569,"category":"✨ Top Up Instant"},{"id":"ff-6900","amount":"6900 Diamonds","price":927350,"category":"✨ Top Up Instant"},{"id":"ff-7290","amount":"7290 Diamonds","price":975129,"category":"✨ Top Up Instant"},{"id":"ff-7295","amount":"7295 Diamonds","price":976105,"category":"✨ Top Up Instant"},{"id":"ff-7310","amount":"7310 Diamonds","price":979032,"category":"✨ Top Up Instant"},{"id":"ff-7340","amount":"7340 Diamonds","price":982930,"category":"✨ Top Up Instant"},{"id":"ff-7360","amount":"7360 Diamonds","price":984881,"category":"✨ Top Up Instant"},{"id":"ff-7430","amount":"7430 Diamonds","price":994632,"category":"✨ Top Up Instant"},{"id":"ff-7645","amount":"7645 Diamonds","price":1023886,"category":"✨ Top Up Instant"},{"id":"ff-7650","amount":"7650 Diamonds","price":1024861,"category":"✨ Top Up Instant"},{"id":"ff-8010","amount":"8010 Diamonds","price":1072642,"category":"✨ Top Up Instant"},{"id":"ff-9290","amount":"9290 Diamonds","price":1249144,"category":"✨ Top Up Instant"},{"id":"ff-9800","amount":"9800 Diamonds","price":1314475,"category":"✨ Top Up Instant"},{"id":"ff-14580","amount":"14580 Diamonds","price":1950257,"category":"✨ Top Up Instant"},{"id":"ff-36500","amount":"36500 Diamonds","price":4875643,"category":"✨ Top Up Instant"},{"id":"ff-37050","amount":"37050 Diamonds","price":4952680,"category":"✨ Top Up Instant"},{"id":"ff-73100","amount":"73100 Diamonds","price":9751285,"category":"✨ Top Up Instant"}]},{"id":"roblox-via-login","name":"Roblox Via Login","publisher":"Roblox Corporation","denominations":[{"id":"rbl-login-80","amount":"80 Robux","price":15587,"category":"Paket Special"},{"id":"rbl-login-160","amount":"160 Robux","price":31174,"category":"Paket Special"},{"id":"rbl-login-240","amount":"240 Robux","price":46761,"category":"Paket Special"},{"id":"rbl-login-320","amount":"320 Robux","price":62348,"category":"Paket Special"},{"id":"rbl-login-500","amount":"500 Robux","price":77935,"category":"Paket Normal"},{"id":"rbl-login-580","amount":"580 Robux","price":93522,"category":"Paket Normal"},{"id":"rbl-login-660","amount":"660 Robux","price":109109,"category":"Paket Normal"},{"id":"rbl-login-740","amount":"740 Robux","price":124696,"category":"Paket Normal"},{"id":"rbl-login-820","amount":"820 Robux","price":140283,"category":"Paket Normal"},{"id":"rbl-login-1000","amount":"1000 Robux","price":155870,"category":"Paket Normal"},{"id":"rbl-login-1500","amount":"1500 Robux","price":233805,"category":"Paket Normal"},{"id":"rbl-login-2000","amount":"2000 Robux","price":311740,"category":"Paket Normal"},{"id":"rbl-login-2500","amount":"2500 Robux","price":389675,"category":"Paket Normal"},{"id":"rbl-login-3500","amount":"3500 Robux","price":545545,"category":"Paket Normal"},{"id":"rbl-login-3000","amount":"3000 Robux","price":467610,"category":"Paket Juragan"},{"id":"rbl-login-4000","amount":"4000 Robux","price":623480,"category":"Paket Juragan"},{"id":"rbl-login-5000","amount":"5000 Robux","price":779350,"category":"Paket Juragan"},{"id":"rbl-login-8000","amount":"8000 Robux","price":1246960,"category":"Paket Juragan"},{"id":"rbl-login-10000","amount":"10000 Robux","price":1558700,"category":"Paket Juragan"},{"id":"rbl-login-15000","amount":"15000 Robux","price":2338050,"category":"Paket Juragan"},{"id":"rbl-login-22000","amount":"22000 Robux","price":3429140,"category":"Paket Juragan"},{"id":"rbl-login-44000","amount":"44000 Robux","price":6858280,"category":"Paket Juragan"}]},{"id":"roblox-via-username","name":"Roblox Via Username","publisher":"Roblox Corporation","denominations":[{"id":"rbl-user-40","amount":"40 Robux (Wajib 18+ & Aktif V2L)","price":8500,"category":"Robux"},{"id":"rbl-user-80","amount":"80 Robux (Wajib 18+ & Aktif V2L)","price":16000,"category":"Robux"},{"id":"rbl-user-160","amount":"160 Robux (Wajib 18+ & Aktif V2L)","price":32000,"category":"Robux"},{"id":"rbl-user-240","amount":"240 Robux (Wajib 18+ & Aktif V2L)","price":48000,"category":"Robux"},{"id":"rbl-user-320","amount":"320 Robux (Wajib 18+ & Aktif V2L)","price":64000,"category":"Robux"},{"id":"rbl-user-400","amount":"400 Robux (Wajib 18+ & Aktif V2L)","price":80000,"category":"Robux"},{"id":"rbl-user-500","amount":"500 Robux (Wajib 18+ & Aktif V2L)","price":85000,"category":"Robux"},{"id":"rbl-user-1000","amount":"1000 Robux (Wajib 18+ & Aktif V2L)","price":170000,"category":"Robux"},{"id":"rbl-user-1500","amount":"1500 Robux (Wajib 18+ & Aktif V2L)","price":255000,"category":"Robux"},{"id":"rbl-user-2000","amount":"2000 Robux (Wajib 18+ & Aktif V2L)","price":340000,"category":"Robux"}]},{"id":"pubg-mobile","name":"PUBG Mobile","publisher":"Level Infinite","denominations":[{"id":"pubg-60","amount":"60 UC","price":16999,"category":"⚡ UC Global"},{"id":"pubg-325","amount":"325 (300+25) UC","price":84999,"category":"⚡ UC Global"},{"id":"pubg-660","amount":"660 (600+60) UC","price":168999,"category":"⚡ UC Global"},{"id":"pubg-1800","amount":"1800 (1500+300) UC","price":422999,"category":"⚡ UC Global"},{"id":"pubg-3850","amount":"3850 (3000+850) UC","price":845999,"category":"⚡ UC Global"},{"id":"pubg-8100","amount":"8100 (6000+2100) UC","price":1691999,"category":"⚡ UC Global"}]},{"id":"genshin-impact","name":"Genshin Impact","publisher":"HoYoverse","denominations":[{"id":"gi-60","amount":"60 Genesis Crystals","price":16000,"category":"✨ Genesis Crystals"},{"id":"gi-300","amount":"300 + 30 Genesis Crystals","price":59500,"category":"✨ Genesis Crystals"},{"id":"gi-980","amount":"980 + 110 Genesis Crystals","price":184000,"category":"✨ Genesis Crystals"},{"id":"gi-1980","amount":"1980 + 260 Genesis Crystals","price":395000,"category":"✨ Genesis Crystals"},{"id":"gi-3280","amount":"3280 + 600 Genesis Crystals","price":590000,"category":"✨ Genesis Crystals"},{"id":"gi-6480","amount":"6480 + 1600 Genesis Crystals","price":1200000,"category":"✨ Genesis Crystals"}]},{"id":"honkai-star-rail","name":"Honkai: Star Rail","publisher":"HoYoverse","denominations":[{"id":"hsr-60","amount":"60 Oneiric Shard","price":14414,"category":"✨ Oneiric Shard"},{"id":"hsr-330","amount":"330 (300 + 30) Oneiric Shard","price":71171,"category":"✨ Oneiric Shard"},{"id":"hsr-1090","amount":"1090 (980 + 110) Oneiric Shard","price":224324,"category":"✨ Oneiric Shard"},{"id":"hsr-2240","amount":"2240 (1980 + 260) Oneiric Shard","price":431532,"category":"✨ Oneiric Shard"},{"id":"hsr-3880","amount":"3880 (3280 + 600) Oneiric Shard","price":719820,"category":"✨ Oneiric Shard"},{"id":"hsr-8080","amount":"8080 (6480 + 1600) Oneiric Shard","price":1440541,"category":"✨ Oneiric Shard"},{"id":"hsr-pass","amount":"Express Supply Pass","price":61000,"category":"🔥 Special Items"}]},{"id":"zenless-zone-zero","name":"Zenless Zone Zero","publisher":"HoYoverse","denominations":[{"id":"zzz-60","amount":"60 Monochrome","price":11977,"category":"✨ Monochrome"},{"id":"zzz-300","amount":"300 Monochrome","price":60897,"category":"✨ Monochrome"},{"id":"zzz-980","amount":"980 Monochrome","price":184115,"category":"✨ Monochrome"},{"id":"zzz-1980","amount":"1980 Monochrome","price":371249,"category":"✨ Monochrome"},{"id":"zzz-3280","amount":"3280 Monochrome","price":607693,"category":"✨ Monochrome"},{"id":"zzz-6480","amount":"6480 Monochrome","price":1265609,"category":"✨ Monochrome"},{"id":"zzz-pass","amount":"Inter-Knot Membership","price":60897,"category":"🔥 Special Items"}]},{"id":"valorant","name":"VALORANT","publisher":"Riot Games","denominations":[{"id":"val-475","amount":"475 VP","price":55374,"category":"✨ Valorant Points"},{"id":"val-1000","amount":"1000 VP","price":110720,"category":"✨ Valorant Points"},{"id":"val-2050","amount":"2050 VP","price":221414,"category":"✨ Valorant Points"},{"id":"val-3650","amount":"3650 VP","price":384491,"category":"✨ Valorant Points"},{"id":"val-5350","amount":"5350 VP","price":552507,"category":"✨ Valorant Points"},{"id":"val-11000","amount":"11000 VP","price":1086209,"category":"✨ Valorant Points"}]},{"id":"arena-of-valor","name":"Arena of Valor","publisher":"Garena","denominations":[{"id":"aov-33","amount":"33 Garena Shells","price":10000,"category":"✨ Voucher"},{"id":"aov-66","amount":"66 Garena Shells","price":20000,"category":"✨ Voucher"},{"id":"aov-165","amount":"165 Garena Shells","price":50000,"category":"✨ Voucher"},{"id":"aov-330","amount":"330 Garena Shells","price":100000,"category":"✨ Voucher"}]},{"id":"call-of-duty-mobile","name":"Call of Duty: Mobile","publisher":"Garena","denominations":[{"id":"codm-31","amount":"31 CP","price":4505,"category":"✨ COD Points"},{"id":"codm-63","amount":"63 CP","price":9009,"category":"✨ COD Points"},{"id":"codm-128","amount":"128 CP","price":18018,"category":"✨ COD Points"},{"id":"codm-321","amount":"321 CP","price":45045,"category":"✨ COD Points"},{"id":"codm-645","amount":"645 CP","price":90090,"category":"✨ COD Points"},{"id":"codm-1373","amount":"1373 CP","price":180180,"category":"✨ COD Points"},{"id":"codm-2750","amount":"2750 CP","price":342342,"category":"✨ COD Points"},{"id":"codm-5619","amount":"5619 CP","price":657658,"category":"✨ COD Points"}]},{"id":"honor-of-kings","name":"Honor of Kings","publisher":"Level Infinite","denominations":[{"id":"hok-16","amount":"16 Tokens","price":2845,"category":"✨ Tokens"},{"id":"hok-80","amount":"80 Tokens","price":14214,"category":"✨ Tokens"},{"id":"hok-240","amount":"240 Tokens","price":45428,"category":"✨ Tokens"},{"id":"hok-400","amount":"400 Tokens","price":71195,"category":"✨ Tokens"},{"id":"hok-560","amount":"560 Tokens","price":106008,"category":"✨ Tokens"},{"id":"hok-800","amount":"800 Tokens","price":139263,"category":"✨ Tokens"},{"id":"hok-1200","amount":"1200 Tokens","price":212705,"category":"✨ Tokens"},{"id":"hok-2400","amount":"2400 Tokens","price":425569,"category":"✨ Tokens"}]},{"id":"wuthering-waves","name":"Wuthering Waves","publisher":"KURO GAMES","denominations":[{"id":"ww-60","amount":"60 Lunite","price":14756,"category":"✨ Lunite"},{"id":"ww-300","amount":"300 Lunite","price":60000,"category":"✨ Lunite"},{"id":"ww-980","amount":"980 Lunite","price":184000,"category":"✨ Lunite"},{"id":"ww-1980","amount":"1980 Lunite","price":395000,"category":"✨ Lunite"},{"id":"ww-3280","amount":"3280 Lunite","price":607000,"category":"✨ Lunite"},{"id":"ww-6480","amount":"6480 Lunite","price":1260000,"category":"✨ Lunite"}]},{"id":"blood-strike","name":"Blood Strike","publisher":"NetEase Games","denominations":[{"id":"bs-100","amount":"100 Gold","price":7400,"category":"✨ Gold"},{"id":"bs-500","amount":"500 Gold","price":35000,"category":"✨ Gold"},{"id":"bs-1000","amount":"1000 Gold","price":69000,"category":"✨ Gold"},{"id":"bs-2200","amount":"2200 Gold","price":145000,"category":"✨ Gold"},{"id":"bs-5000","amount":"5000 Gold","price":320000,"category":"✨ Gold"}]},{"id":"efootball","name":"eFootball","publisher":"KONAMI","denominations":[{"id":"ef-100","amount":"100 eFootball Coins","price":16000,"category":"✨ Coins"},{"id":"ef-310","amount":"310 eFootball Coins","price":45000,"category":"✨ Coins"},{"id":"ef-650","amount":"650 eFootball Coins","price":90000,"category":"✨ Coins"},{"id":"ef-1040","amount":"1040 eFootball Coins","price":145000,"category":"✨ Coins"},{"id":"ef-2130","amount":"2130 eFootball Coins","price":285000,"category":"✨ Coins"},{"id":"ef-3250","amount":"3250 eFootball Coins","price":425000,"category":"✨ Coins"},{"id":"ef-5700","amount":"5700 eFootball Coins","price":730000,"category":"✨ Coins"}]},{"id":"ea-sports-fc-mobile","name":"EA SPORTS FC Mobile","publisher":"Electronic Arts","denominations":[{"id":"fc-40","amount":"40 FC Points","price":6400,"category":"✨ FC Points"},{"id":"fc-100","amount":"100 FC Points","price":15000,"category":"✨ FC Points"},{"id":"fc-520","amount":"520 FC Points","price":70000,"category":"✨ FC Points"},{"id":"fc-1070","amount":"1070 FC Points","price":135000,"category":"✨ FC Points"},{"id":"fc-2200","amount":"2200 FC Points","price":270000,"category":"✨ FC Points"},{"id":"fc-5750","amount":"5750 FC Points","price":700000,"category":"✨ FC Points"}]},{"id":"league-of-legends-wild-rift","name":"League of Legends: Wild Rift","publisher":"Riot Games","denominations":[{"id":"wr-425","amount":"425 Wild Cores","price":14300,"category":"✨ Wild Cores"},{"id":"wr-1000","amount":"1000 Wild Cores","price":32000,"category":"✨ Wild Cores"},{"id":"wr-1850","amount":"1850 Wild Cores","price":58000,"category":"✨ Wild Cores"},{"id":"wr-2800","amount":"2800 Wild Cores","price":86000,"category":"✨ Wild Cores"},{"id":"wr-4250","amount":"4250 Wild Cores","price":130000,"category":"✨ Wild Cores"},{"id":"wr-10000","amount":"10000 Wild Cores","price":290000,"category":"✨ Wild Cores"}]},{"id":"marvel-rivals","name":"Marvel Rivals","publisher":"NetEase Games","denominations":[{"id":"mr-100","amount":"100 Lattice","price":16200,"category":"✨ Lattice"},{"id":"mr-500","amount":"500 Lattice","price":76000,"category":"✨ Lattice"},{"id":"mr-1000","amount":"1000 Lattice","price":150000,"category":"✨ Lattice"},{"id":"mr-2180","amount":"2180 Lattice","price":315000,"category":"✨ Lattice"},{"id":"mr-5680","amount":"5680 Lattice","price":790000,"category":"✨ Lattice"}]},{"id":"lifeafter","name":"LifeAfter","publisher":"NetEase Games","denominations":[{"id":"la-60","amount":"60 Credits","price":5800,"category":"✨ Credits"},{"id":"la-300","amount":"300 Credits","price":25000,"category":"✨ Credits"},{"id":"la-980","amount":"980 Credits","price":85000,"category":"✨ Credits"},{"id":"la-1980","amount":"1980 Credits","price":165000,"category":"✨ Credits"},{"id":"la-3280","amount":"3280 Credits","price":270000,"category":"✨ Credits"},{"id":"la-6480","amount":"6480 Credits","price":520000,"category":"✨ Credits"}]},{"id":"point-blank","name":"Point Blank","publisher":"Zepetto","denominations":[{"id":"pb-100","amount":"100 Cash","price":9000,"category":"✨ Cash"},{"id":"pb-500","amount":"500 Cash","price":42000,"category":"✨ Cash"},{"id":"pb-1000","amount":"1000 Cash","price":83000,"category":"✨ Cash"},{"id":"pb-2500","amount":"2500 Cash","price":205000,"category":"✨ Cash"},{"id":"pb-5000","amount":"5000 Cash","price":400000,"category":"✨ Cash"}]},{"id":"delta-force","name":"Delta Force","publisher":"Garena","denominations":[{"id":"df-33","amount":"33 Garena Shells","price":10000,"category":"✨ Voucher"},{"id":"df-66","amount":"66 Garena Shells","price":20000,"category":"✨ Voucher"},{"id":"df-165","amount":"165 Garena Shells","price":50000,"category":"✨ Voucher"},{"id":"df-330","amount":"330 Garena Shells","price":100000,"category":"✨ Voucher"}]},{"id":"black-clover-m","name":"Black Clover M","publisher":"Garena","denominations":[{"id":"bcm-33","amount":"33 Garena Shells","price":10000,"category":"✨ Voucher"},{"id":"bcm-66","amount":"66 Garena Shells","price":20000,"category":"✨ Voucher"},{"id":"bcm-165","amount":"165 Garena Shells","price":50000,"category":"✨ Voucher"},{"id":"bcm-330","amount":"330 Garena Shells","price":100000,"category":"✨ Voucher"}]},{"id":"speed-drifters","name":"Speed Drifters","publisher":"Garena","denominations":[{"id":"sd-56","amount":"56 Diamonds","price":9816,"category":"✨ Diamonds"},{"id":"sd-112","amount":"112 Diamonds","price":19632,"category":"✨ Diamonds"},{"id":"sd-282","amount":"282 Diamonds","price":48977,"category":"✨ Diamonds"},{"id":"sd-568","amount":"568 Diamonds","price":97954,"category":"✨ Diamonds"},{"id":"sd-1160","amount":"1160 Diamonds","price":195000,"category":"✨ Diamonds"}]},{"id":"honkai-impact-3","name":"Honkai Impact 3rd","publisher":"HoYoverse","denominations":[{"id":"hi3-65","amount":"65 Crystals","price":13700,"category":"✨ Crystals"},{"id":"hi3-330","amount":"330 Crystals","price":60000,"category":"✨ Crystals"},{"id":"hi3-710","amount":"710 Crystals","price":120000,"category":"✨ Crystals"},{"id":"hi3-1430","amount":"1430 Crystals","price":240000,"category":"✨ Crystals"},{"id":"hi3-3050","amount":"3050 Crystals","price":500000,"category":"✨ Crystals"}]}];

const PAYMENT_METHODS = new Set(["qris","dana","ovo","gopay","shopeepay","bca-va","bri-va","bni-va","mandiri-va","permata-va","cimb-va","danamon-va","btn-va"]);

const corsHeaders=origin=>({"content-type":"application/json; charset=UTF-8","cache-control":"no-store","access-control-allow-origin":origin,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"Content-Type, Authorization","access-control-max-age":"86400","vary":"Origin"});
const json = (data,status=200,origin=ALLOWED_ORIGIN)=>new Response(JSON.stringify(data),{status,headers:corsHeaders(origin)});

const corsOrigin=request=>{const origin=request.headers.get("Origin")||"";return origin===ALLOWED_ORIGIN?origin:ALLOWED_ORIGIN;};

async function handleMeloProfile(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  const apiKey=String(env.MELO_API_KEY||"").trim();
  const secretKey=String(env.MELO_SECRET_KEY||"").trim();
  if(!apiKey||!secretKey)return json({ok:false,error:"Melo API credentials belum lengkap di Cloudflare Secrets."},503);
  try{
    const response=await fetch("https://api.melostore.id/api/v1/h2h/profile",{
      method:"GET",
      headers:{"Accept":"application/json","X-API-Key":apiKey,"X-Secret-Key":secretKey},
      signal:AbortSignal.timeout(12000),
      cache:"no-store"
    });
    const payload=await response.json().catch(()=>null);
    if(!response.ok||payload?.success!==true){
      const status=Number(response.status)||502;
      const message=status===401?"Melo menolak kredensial (401). Periksa API Key dan Secret Key."
        :status===403?"Akses Melo ditolak (403). Periksa status akun dan IP whitelist."
        :status===429?"Batas request Melo tercapai (429). Coba lagi setelah jeda."
        :"Melo profile gagal diakses (HTTP "+status+").";
      return json({ok:false,error:message,upstreamStatus:status},502);
    }
    const data=payload.data||{};
    return json({ok:true,provider:"Melo H2H",connected:true,profile:{
      name:data.name||null,
      tier:data.tier?.name||null,
      tierCode:data.tier?.code||null,
      rateLimit:data.tier?.rate_limit??null,
      maxIps:data.tier?.max_ips??null,
      balance:data.h2h_balance??null,
      sandboxMode:data.is_sandbox_mode??null,
      active:data.is_active??null
    }});
  }catch(error){
    const timedOut=String(error?.name||"")==="TimeoutError";
    console.error("Melo profile request failed",timedOut?"timeout":String(error?.message||error));
    return json({ok:false,error:timedOut?"Koneksi ke Melo timeout. Coba lagi.":"Worker gagal menghubungi Melo API."},502);
  }
}


const normalizeOrderId=value=>{const id=String(value||"").trim();return /^[A-Za-z0-9._~-]{1,50}$/.test(id)?id:null;};

async function getLiveCatalog(){
  const headers={"apikey":SUPABASE_PUBLISHABLE_KEY,"Accept":"application/json","Cache-Control":"no-store"};
  const [gamesResponse,productsResponse]=await Promise.all([
    fetch(SUPABASE_URL+"/rest/v1/store_games?select=slug,name,publisher,icon_url,banner_url,description,is_active&is_active=eq.true",{headers}),
    fetch(SUPABASE_URL+"/rest/v1/store_products?select=id,game_slug,amount,price,category,is_active,discount_type,discount_value,discount_active&is_active=eq.true",{headers})
  ]);
  if(!gamesResponse.ok||!productsResponse.ok)throw new Error("Supabase catalog lookup failed: games="+gamesResponse.status+", products="+productsResponse.status);
  const [games,products]=await Promise.all([gamesResponse.json(),productsResponse.json()]);
  if(!Array.isArray(games)||!Array.isArray(products))throw new Error("Supabase catalog response invalid");
  const activeGames=new Map(games.map(g=>[String(g.slug),g]));
  const catalog=new Map();
  for(const item of products){
    const game=activeGames.get(String(item.game_slug));
    const id=String(item.id??"").trim(),price=Number(item.price);
    if(!game||!id||!Number.isSafeInteger(price)||price<1)continue;
    if(!catalog.has(String(game.slug))){let accountConfig={useId:true,useServer:true,idLabel:"Player ID",idRequired:true,serverMode:null,serverOptions:[],serverRequired:true};const meta=String(game.description||"").match(/\n?\[\[LEO_CONFIG:(.*?)\]\]$/);if(meta){try{accountConfig={...accountConfig,...JSON.parse(meta[1])};}catch(_){}}if(!["none","manual","select"].includes(accountConfig.serverMode))accountConfig.serverMode=accountConfig.useServer===false||["pubg-mobile","free-fire","freefire","valorant","roblox-via-login","roblox-via-username"].includes(String(game.slug).toLowerCase())?"none":"manual";if(!Array.isArray(accountConfig.serverOptions))accountConfig.serverOptions=[];catalog.set(String(game.slug),{id:String(game.slug),slug:String(game.slug),name:String(game.name||game.slug),publisher:game.publisher||"Publisher",icon:game.icon_url||"",image:game.icon_url||"",banner:game.banner_url||"",accountConfig,denominations:[]});}
    const discountType=item.discount_type==="fixed"?"fixed":"percent",discountValue=Math.max(0,Number(item.discount_value)||0),discountActive=item.discount_active===true;const discountAmount=discountActive?(discountType==="percent"?Math.round(price*Math.min(100,discountValue)/100):Math.min(price,discountValue)):0;const salePrice=Math.max(0,price-discountAmount);catalog.get(String(game.slug)).denominations.push({id,amount:String(item.amount||id),price:salePrice,originalPrice:price,discountActive:discountActive&&salePrice<price,category:item.category||"Top Up"});
  }
  return catalog;
}

const getProduct=(catalog,id)=>catalog.get(String(id||"").trim())||null;
const getDenomination=(product,id)=>product?.denominations.find(item=>item.id===String(id||"").trim())||null;

const getPaymentName=id=>({qris:"QRIS",dana:"DANA",ovo:"OVO",gopay:"GoPay",shopeepay:"ShopeePay","bca-va":"BCA Virtual Account","bri-va":"BRI Virtual Account","bni-va":"BNI Virtual Account","mandiri-va":"Mandiri Virtual Account","permata-va":"Permata Virtual Account","cimb-va":"CIMB Niaga Virtual Account","danamon-va":"Danamon Virtual Account","btn-va":"BTN Virtual Account"}[id]||id);

const getPaymentGross=(base,payment)=>payment==="qris"?base+Math.round(base*.8/100):base;

const isPaid=(status,fraud)=>status==="settlement"||(status==="capture"&&fraud!=="deny");

async function sha512Hex(value){const d=await crypto.subtle.digest("SHA-512",new TextEncoder().encode(value));return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,"0")).join("");}

async function verifyNotification(body,key){if(!key||!body?.signature_key)return false;const raw=String(body.order_id||"")+String(body.status_code||"")+String(body.gross_amount||"")+key;return (await sha512Hex(raw))===String(body.signature_key).toLowerCase();}

async function ensureOrderTable(db){await db.prepare("CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, customer_name TEXT, customer_email TEXT, customer_whatsapp TEXT, product_id TEXT NOT NULL, product_name TEXT NOT NULL, denomination_id TEXT NOT NULL, denomination_name TEXT NOT NULL, player_id TEXT, server_id TEXT, payment_method TEXT NOT NULL, subtotal INTEGER NOT NULL, fee INTEGER NOT NULL, discount INTEGER NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL, midtrans_transaction_id TEXT, midtrans_status TEXT, snap_token TEXT, snap_redirect_url TEXT, qris_url TEXT, qris_expiry_time TEXT, payment_data TEXT, payment_expiry_time TEXT, payment_redirect_url TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)").run();await db.prepare("ALTER TABLE orders ADD COLUMN qris_url TEXT").run().catch(()=>{});await db.prepare("ALTER TABLE orders ADD COLUMN qris_expiry_time TEXT").run().catch(()=>{});await db.prepare("ALTER TABLE orders ADD COLUMN payment_data TEXT").run().catch(()=>{});await db.prepare("ALTER TABLE orders ADD COLUMN payment_expiry_time TEXT").run().catch(()=>{});await db.prepare("ALTER TABLE orders ADD COLUMN payment_redirect_url TEXT").run().catch(()=>{});}
async function ensureOrderReviewTable(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS order_reviews (order_id TEXT PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, CHECK(length(comment)<=1000))").run();
  await db.prepare("ALTER TABLE order_reviews ADD COLUMN reviewer_id INTEGER").run().catch(()=>{});
  await db.prepare("ALTER TABLE order_reviews ADD COLUMN display_name TEXT").run().catch(()=>{});
  await db.prepare("ALTER TABLE order_reviews ADD COLUMN review_number INTEGER").run().catch(()=>{});
  await db.prepare("CREATE TABLE IF NOT EXISTS public_reviewers (id INTEGER PRIMARY KEY AUTOINCREMENT, identity_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)").run();
  const legacy=await db.prepare("SELECT order_id FROM order_reviews WHERE review_number IS NULL ORDER BY created_at ASC,order_id ASC").all();
  for(const row of (legacy.results||[])){
    const next=await db.prepare("SELECT COALESCE(MAX(review_number),0)+1 AS nextNumber FROM order_reviews").first();
    await db.prepare("UPDATE order_reviews SET review_number=? WHERE order_id=? AND review_number IS NULL").bind(Number(next?.nextNumber)||1,row.order_id).run();
  }
  await db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_order_reviews_number ON order_reviews(review_number)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS order_review_sequence (id INTEGER PRIMARY KEY CHECK(id=1),last_number INTEGER NOT NULL DEFAULT 0)").run();
  await db.prepare("INSERT OR IGNORE INTO order_review_sequence(id,last_number) VALUES(1,0)").run();
  await db.prepare("UPDATE order_review_sequence SET last_number=MAX(last_number,(SELECT COALESCE(MAX(review_number),0) FROM order_reviews)) WHERE id=1").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_order_reviews_created_at ON order_reviews(created_at DESC)").run();
}
async function hashReviewIdentity(value){
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(value||"").trim().toLowerCase()));
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function maskReviewEmail(email){
  const local=String(email||"").trim().split("@")[0].replace(/[^a-z0-9._-]/gi,"");
  if(!local)return "";
  if(local.length<=3)return local.charAt(0)+"*****";
  return local.slice(0,3)+"*"+local.slice(3,5)+"*****";
}
async function getPublicReviewer(db,identity){
  const key=await hashReviewIdentity(identity),now=new Date().toISOString();
  await db.prepare("INSERT OR IGNORE INTO public_reviewers(identity_hash,created_at) VALUES(?,?)").bind(key,now).run();
  return db.prepare("SELECT id FROM public_reviewers WHERE identity_hash=?").bind(key).first();
}
async function handleSubmitOrderReview(request,env,orderId){
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const id=normalizeOrderId(orderId);if(!id)return json({ok:false,error:"Order ID tidak valid."},400);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"Format ulasan tidak valid."},400);}
  const rating=Number(body?.rating),comment=String(body?.comment||"").trim();
  if(!Number.isInteger(rating)||rating<1||rating>5)return json({ok:false,error:"Pilih rating bintang 1 sampai 5."},400);
  if(comment.length>1000)return json({ok:false,error:"Ulasan maksimal 1.000 karakter."},400);
  await ensureOrderTable(env.DB);await ensureOrderReviewTable(env.DB);
  const order=await env.DB.prepare("SELECT id,status,customer_email,customer_whatsapp FROM orders WHERE id=?").bind(id).first();
  if(!order)return json({ok:false,error:"Transaksi tidak ditemukan."},404);
  if(!["Pembayaran Berhasil","Pesanan Diproses","Top Up Berhasil"].includes(String(order.status||"")))return json({ok:false,error:"Ulasan hanya bisa dikirim setelah pembayaran berhasil."},409);
  const submittedEmail=String(body?.email||"").trim().toLowerCase(),storedEmail=String(order.customer_email||"").trim().toLowerCase();
  const submittedPhone=String(body?.whatsapp||"").replace(/\D/g,""),storedPhone=String(order.customer_whatsapp||"").replace(/\D/g,"");
  if(!((submittedEmail&&storedEmail&&submittedEmail===storedEmail)||(submittedPhone&&storedPhone&&submittedPhone===storedPhone)))return json({ok:false,error:"Verifikasi kontak transaksi gagal. Muat ulang halaman pesanan lalu coba lagi."},403);
  const user=await verifyPushUser(request);
  const verifiedEmail=String(user?.email||"").trim().toLowerCase();
  const identity=user?.id?("user:"+user.id):(storedEmail||storedPhone?("guest:"+(storedEmail||storedPhone)):"");
  if(!identity)return json({ok:false,error:"Identitas pelanggan tidak dapat diverifikasi."},400);
  const reviewer=await getPublicReviewer(env.DB,identity);
  const displayName=user&&!user.is_anonymous&&verifiedEmail?maskReviewEmail(verifiedEmail):"Pelanggan LEOOSTORE.id";
  const now=new Date().toISOString();
  const sequence=await env.DB.prepare("UPDATE order_review_sequence SET last_number=last_number+1 WHERE id=1 RETURNING last_number").first();
  const reviewNumber=Number(sequence?.last_number)||1;
  const inserted=await env.DB.prepare("INSERT OR IGNORE INTO order_reviews(order_id,rating,comment,created_at,reviewer_id,display_name,review_number) VALUES(?,?,?,?,?,?,?)").bind(id,rating,comment,now,reviewer.id,displayName,reviewNumber).run();
  if(Number(inserted?.meta?.changes||0)!==1){
    const existing=await env.DB.prepare("SELECT rating,comment,created_at AS createdAt FROM order_reviews WHERE order_id=?").bind(id).first();
    return json({ok:false,error:"Ulasan untuk transaksi ini sudah pernah dikirim.",review:existing||null},409);
  }
  return json({ok:true,review:{rating,comment,createdAt:now,displayName,reviewNumber}});
}
async function handlePublicReviews(env,url){
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  await ensureOrderTable(env.DB);await ensureOrderReviewTable(env.DB);
  const limit=Math.max(1,Math.min(50,Number(url.searchParams.get("limit"))||12));
  const offset=Math.max(0,Number(url.searchParams.get("offset"))||0);
  const game=String(url.searchParams.get("game")||"").trim().slice(0,160);
  const where="o.status IN ('Pembayaran Berhasil','Pesanan Diproses','Top Up Berhasil')"+(game?" AND o.product_name=?":"");
  const summaryQuery="SELECT COUNT(*) AS count,ROUND(AVG(r.rating),1) AS average FROM order_reviews r INNER JOIN orders o ON o.id=r.order_id WHERE "+where;
  const summary=game?await env.DB.prepare(summaryQuery).bind(game).first():await env.DB.prepare(summaryQuery).first();
  const distributionQuery="SELECT r.rating,COUNT(*) AS count FROM order_reviews r INNER JOIN orders o ON o.id=r.order_id WHERE "+where+" GROUP BY r.rating";
  const distributionRows=game?await env.DB.prepare(distributionQuery).bind(game).all():await env.DB.prepare(distributionQuery).all();
  const ratingDistribution={1:0,2:0,3:0,4:0,5:0};
  for(const row of distributionRows.results||[])ratingDistribution[Number(row.rating)]=Number(row.count)||0;
  const rowsQuery="SELECT r.order_id AS orderId,r.review_number AS reviewNumber,r.rating,r.comment,r.created_at AS createdAt,r.display_name AS displayName,r.reviewer_id AS reviewerId,o.product_name AS productName,o.denomination_name AS denomination,o.created_at AS transactionCreatedAt FROM order_reviews r INNER JOIN orders o ON o.id=r.order_id WHERE "+where+" ORDER BY r.created_at DESC LIMIT ? OFFSET ?";
  const rows=game?await env.DB.prepare(rowsQuery).bind(game,limit,offset).all():await env.DB.prepare(rowsQuery).bind(limit,offset).all();
  const items=(rows.results||[]).map(row=>({orderId:row.orderId,reviewNumber:Number(row.reviewNumber)||0,rating:Number(row.rating),comment:String(row.comment||""),createdAt:row.createdAt,productName:String(row.productName||""),denomination:String(row.denomination||""),transactionCreatedAt:row.transactionCreatedAt||null,displayName:String(row.displayName==="Pelanggan LEOOSTORE"?"Pelanggan LEOOSTORE.id":(row.displayName||(row.reviewerId?("Pelanggan LEOOSTORE.id #"+String(row.reviewerId).padStart(3,"0")):"Pelanggan LEOOSTORE.id")))}));
  return json({ok:true,game:game||null,average:Number(summary?.average)||0,count:Number(summary?.count)||0,ratingDistribution,items,limit,offset});
}


function robloxBase64(bytes){let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary);}
function robloxUnbase64(value){const binary=atob(value);return Uint8Array.from(binary,char=>char.charCodeAt(0));}
async function getRobloxCryptoKey(env){
  let raw;try{raw=robloxUnbase64(String(env.ROBLOX_CREDENTIAL_KEY||""));}catch{throw new Error("ROBLOX_CREDENTIAL_KEY belum valid.");}
  if(raw.length!==32)throw new Error("ROBLOX_CREDENTIAL_KEY harus berupa 32 byte dalam format Base64.");
  return crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"]);
}
async function encryptRobloxPassword(password,env){
  const key=await getRobloxCryptoKey(env),iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(password));
  return {iv:robloxBase64(iv),ciphertext:robloxBase64(new Uint8Array(encrypted))};
}
async function ensureRobloxCredentialTable(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS roblox_order_credentials (order_id TEXT PRIMARY KEY, iv TEXT NOT NULL, ciphertext TEXT NOT NULL, expires_at TEXT NOT NULL, consumed_at TEXT, created_at TEXT NOT NULL)").run();
}
async function cleanupExpiredRobloxCredentials(db){
  if(!db)return {deleted:0};
  await ensureRobloxCredentialTable(db);
  const result=await db.prepare("DELETE FROM roblox_order_credentials WHERE expires_at<=?").bind(new Date().toISOString()).run();
  return {deleted:Number(result?.meta?.changes||0)};
}
async function handleRevealRobloxCredential(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid atau sudah berakhir. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"Permintaan tidak valid."},400);}
  const orderId=normalizeOrderId(body?.orderId);if(!orderId)return json({ok:false,error:"Order ID tidak valid."},400);
  const order=await env.DB.prepare("SELECT id,status,product_id,product_name FROM orders WHERE id=?").bind(orderId).first();
  if(!order)return json({ok:false,error:"Pesanan tidak ditemukan."},404);
  if(!["roblox-via-login","roblox-via-username"].includes(String(order.product_id||"").toLowerCase())&&!/roblox/i.test(String(order.product_name||"")))return json({ok:false,error:"Pesanan ini bukan pesanan Roblox."},400);
  if(order.status!=="Pembayaran Berhasil")return json({ok:false,error:"Password hanya bisa dibuka setelah pembayaran berhasil."},409);
  await ensureRobloxCredentialTable(env.DB);
  const now=new Date().toISOString();
  const consumed=await env.DB.prepare("UPDATE roblox_order_credentials SET consumed_at=? WHERE order_id=? AND consumed_at IS NULL AND expires_at>?").bind(now,orderId,now).run();
  if(Number(consumed?.meta?.changes||0)!==1){
    const credential=await env.DB.prepare("SELECT expires_at,consumed_at FROM roblox_order_credentials WHERE order_id=?").bind(orderId).first();
    if(!credential)return json({ok:false,error:"Kredensial tidak tersedia untuk pesanan ini."},404);
    return json({ok:false,error:credential.consumed_at?"Password sudah pernah dibuka.":"Token password sudah kedaluwarsa."},410);
  }
  const credential=await env.DB.prepare("SELECT iv,ciphertext FROM roblox_order_credentials WHERE order_id=?").bind(orderId).first();
  if(!credential)return json({ok:false,error:"Kredensial tidak ditemukan."},404);
  let password;
  try{
    const key=await getRobloxCryptoKey(env);
    const plaintext=await crypto.subtle.decrypt({name:"AES-GCM",iv:robloxUnbase64(credential.iv)},key,robloxUnbase64(credential.ciphertext));
    password=new TextDecoder().decode(plaintext);
  }catch(error){
    await env.DB.prepare("DELETE FROM roblox_order_credentials WHERE order_id=?").bind(orderId).run().catch(()=>{});
    console.error("Roblox credential decryption failed",String(error?.message||error));
    return json({ok:false,error:"Password gagal dibuka. Kredensial telah dinonaktifkan. Hubungi teknis."},500);
  }
  const deleted=await env.DB.prepare("DELETE FROM roblox_order_credentials WHERE order_id=? AND consumed_at IS NOT NULL").bind(orderId).run();
  if(Number(deleted?.meta?.changes||0)!==1)return json({ok:false,error:"Kredensial tidak dapat dihapus dengan aman. Hubungi teknis."},500);
  return json({ok:true,password});

async function notifyOrderEmail(env,order,type){
  if(typeof sendOrderEmail!=="function"){
    console.warn("Order email skipped: sendOrderEmail is not configured",type);
    return;
  }
  try{await sendOrderEmail(env,order,type);}
  catch(error){console.error("Order email failed; order processing continues",type,String(error?.message||error));}
}

function midtransExpiryIso(value){
  if(!value)return null;
  const raw=String(value).trim();
  if(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw))return raw.replace(" ","T")+"+07:00";
  const parsed=new Date(raw);
  return Number.isFinite(parsed.getTime())?parsed.toISOString():null;
}
function getCoreApiPaymentConfig(paymentId){
  const banks={"bca-va":"bca","bri-va":"bri","bni-va":"bni","permata-va":"permata","cimb-va":"cimb"};
  if(["qris","gopay","shopeepay"].includes(paymentId))return {kind:paymentId};
  if(banks[paymentId])return {kind:"bank_transfer",bank:banks[paymentId]};
  if(paymentId==="mandiri-va")return {kind:"echannel"};
  return null;
}
function extractCorePaymentData(paymentId,response){
  const actions=Array.isArray(response?.actions)?response.actions:[];
  const actionUrl=name=>{
    const value=actions.find(item=>item?.name===name)?.url;
    if(typeof value!=="string")return null;
    try{const url=new URL(value);return url.protocol==="https:"?url.toString():null;}catch{return null;}
  };
  const vaNumbers=Array.isArray(response?.va_numbers)?response.va_numbers.map(item=>({bank:String(item?.bank||""),vaNumber:String(item?.va_number||"")})).filter(item=>item.vaNumber):[];
  return {data:{bank:paymentId.endsWith("-va")?paymentId.replace("-va","").toUpperCase():null,vaNumbers,billKey:response?.bill_key?String(response.bill_key):null,billerCode:response?.biller_code?String(response.biller_code):null,qrUrl:paymentId==="qris"?actionUrl("generate-qr-code"):null,redirectUrl:["gopay","shopeepay"].includes(paymentId)?actionUrl("deeplink-redirect"):null},expiry:midtransExpiryIso(response?.expiry_time)};
}

async function handleCreateOrderUnsafe(request,env){
  console.log("POST /api/orders received",{contentType:request.headers.get("Content-Type")||"",origin:request.headers.get("Origin")||""});
  if(!env.DB||!env.MIDTRANS_SERVER_KEY)return json({ok:false,error:"Payment backend belum dikonfigurasi."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"JSON tidak valid."},400);}
  let liveCatalog;
  try{liveCatalog=await getLiveCatalog();}catch(error){const detail=String(error?.message||error);console.error("Live catalog lookup failed",detail);const match=detail.match(/games=(\d+), products=(\d+)/);return json({ok:false,error:"Katalog belum dapat diverifikasi. Coba lagi beberapa saat.",stage:"supabase-catalog", ...(match?{gamesStatus:Number(match[1]),productsStatus:Number(match[2])}:{diagnostic:detail.slice(0,180)})},503);}
  const orderId=normalizeOrderId(body.orderId),product=getProduct(liveCatalog,body.productId),denomination=getDenomination(product,body.denominationId),paymentId=String(body.paymentId||"").trim(),quantity=Math.max(1,Math.min(99,Math.floor(Number(body.quantity)||1)));
  if(!orderId||!product||!denomination||!PAYMENT_METHODS.has(paymentId))return json({ok:false,error:"Produk atau metode pembayaran tidak valid atau sudah tidak aktif."},400);
  const email=String(body.email||"").trim(),whatsapp=String(body.whatsapp||"").trim(),playerId=String(body.playerId||"").trim().slice(0,120),server=String(body.server||"").trim().slice(0,80),promo=String(body.promo||"").trim().toUpperCase();
  const isRobloxOrder=["roblox-via-login","roblox-via-username"].includes(String(product.id||"").toLowerCase());
  const robloxPassword=isRobloxOrder?String(body.robloxPassword||""):"";
  if(isRobloxOrder&&(!robloxPassword||robloxPassword.length>256||!playerId))return json({ok:false,error:"Username dan password Roblox wajib diisi dengan benar."},400);
  const accountConfig=product.accountConfig||{useId:true,useServer:true,serverMode:"manual"};
  const legacyNoServer=["pubg-mobile","free-fire","freefire","valorant"].includes(String(product.id||"").toLowerCase());
  const serverMode=["none","manual","select"].includes(accountConfig.serverMode)?accountConfig.serverMode:(accountConfig.useServer===false||legacyNoServer?"none":"manual");
  if(!isRobloxOrder&&accountConfig.useId!==false&&accountConfig.idRequired!==false&&!playerId)return json({ok:false,error:"Data akun wajib diisi."},400);
  if(!isRobloxOrder&&serverMode!=="none"&&accountConfig.serverRequired!==false&&!server)return json({ok:false,error:"Server wajib dipilih atau diisi."},400);
  if(!isRobloxOrder&&serverMode==="select"){
    const allowed=accountConfig.serverOptions.map(value=>String(value).trim()).filter(Boolean);
    if(!allowed.includes(server))return json({ok:false,error:"Pilihan server tidak valid untuk game ini."},400);
  }
  let robloxEncrypted=null;
  if(isRobloxOrder){try{robloxEncrypted=await encryptRobloxPassword(robloxPassword,env);await ensureRobloxCredentialTable(env.DB);}catch(error){console.error("Roblox credential encryption unavailable",String(error?.message||error));return json({ok:false,error:"Fitur pesanan Roblox belum siap. Silakan hubungi admin."},503);}}
  if(email&&(email.length>160||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))return json({ok:false,error:"Email tidak valid."},400);
  const subtotal=denomination.price*quantity;
  let promoDiscount=0,promoRow=null;
  if(promo){
    let promoResponse;
    try{
      promoResponse=await fetch(SUPABASE_URL+"/rest/v1/store_promos?select=code,discount_type,discount_value,is_active,starts_at,ends_at,usage_limit,usage_count,per_user_limit,min_purchase&is_active=eq.true",{
        headers:{"apikey":SUPABASE_PUBLISHABLE_KEY,"Accept":"application/json","Cache-Control":"no-store"}
      });
    }catch(error){
      console.error("Supabase promo lookup failed",error);
      return json({ok:false,error:"Promo belum dapat diverifikasi. Coba lagi beberapa saat."},503);
    }
    if(!promoResponse.ok){
      console.error("Supabase promo lookup returned",promoResponse.status);
      return json({ok:false,error:"Promo belum dapat diverifikasi. Coba lagi beberapa saat."},503);
    }
    const promoRows=await promoResponse.json().catch(()=>null);
    if(!Array.isArray(promoRows))return json({ok:false,error:"Data promo tidak valid."},503);
    promoRow=promoRows.find(row=>String(row.code||"").trim().toUpperCase()===promo);
    if(!promoRow)return json({ok:false,error:"Kode promo tidak ditemukan atau nonaktif."},400);
    const nowDate=new Date();
    if(promoRow.starts_at&&nowDate<new Date(promoRow.starts_at))return json({ok:false,error:"Kode promo belum mulai berlaku."},400);
    if(promoRow.ends_at&&nowDate>new Date(promoRow.ends_at))return json({ok:false,error:"Kode promo sudah kedaluwarsa."},400);
    if(Number(promoRow.min_purchase||0)>subtotal)return json({ok:false,error:"Minimum transaksi untuk promo ini belum terpenuhi."},400);
    
    const discountValue=Number(promoRow.discount_value);
    if(!Number.isFinite(discountValue)||discountValue<=0)return json({ok:false,error:"Pengaturan diskon promo tidak valid."},400);
    if(promoRow.discount_type==="percent"){
      if(discountValue>100)return json({ok:false,error:"Persentase diskon promo tidak valid."},400);
      promoDiscount=Math.round(subtotal*discountValue/100);
    }else if(promoRow.discount_type==="fixed"){
      promoDiscount=Math.round(discountValue);
    }else return json({ok:false,error:"Jenis diskon promo tidak valid."},400);
    promoDiscount=Math.min(subtotal,Math.max(0,promoDiscount));
  }
  const totalBeforePaymentFee=Math.max(0,subtotal-promoDiscount),total=getPaymentGross(totalBeforePaymentFee,paymentId),now=new Date().toISOString();
  const fee=total-totalBeforePaymentFee;
  await ensureOrderTable(env.DB);
  const existing=await env.DB.prepare("SELECT id,snap_token,total,status FROM orders WHERE id = ?").bind(orderId).first();
  if(existing)return json({ok:true,orderId:existing.id,token:existing.snap_token,total:existing.total,status:existing.status,reused:true});
  let promoReserved=false;
  if(promo){
    const promoCustomerKey=await makePromoCustomerKey(email,whatsapp);
    if(promoRow.per_user_limit!=null&&!promoCustomerKey)return json({ok:false,error:"Masukkan email atau WhatsApp untuk menggunakan promo ini."},400);
    try{
      promoReserved=await reservePromoUsage(env.DB,{code:promo,orderId,customerKey:promoCustomerKey||"anonymous:"+orderId,usageLimit:promoRow.usage_limit,usageCount:promoRow.usage_count,perUserLimit:promoRow.per_user_limit,now});
    }catch(error){
      console.error("Promo usage reservation failed",error);
      return json({ok:false,error:"Kuota promo belum dapat diverifikasi. Coba lagi beberapa saat."},503);
    }
    if(!promoReserved)return json({ok:false,error:"Kuota promo habis atau batas penggunaan per pelanggan tercapai."},400);
  }
  // Core API is used for QRIS, GoPay, ShopeePay and supported VA banks.
  // DANA stays on Snap; OVO Core API needs the customer's registered OVO phone number.
  const midtransItemName=(String(product.name||"Game")+" - "+String(denomination.amount||denomination.id)).replace(/\s+/g," ").trim().slice(0,50);
  const midtransItemPrice=Number(total);
  if(!Number.isSafeInteger(midtransItemPrice)||midtransItemPrice<1){if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Total pembayaran tidak valid.",stage:"midtrans-amount"},400);}
  const itemDetails=[{id:String(denomination.id).slice(0,50),price:midtransItemPrice,quantity:1,name:midtransItemName}];
  const midtransGrossAmount=itemDetails.reduce((sum,item)=>sum+(item.price*item.quantity),0);
  let response,midtrans={},token=null,redirectUrl=null,qrisUrl=null,qrisExpiryTime=null,paymentData=null,paymentExpiryTime=null,paymentRedirectUrl=null;
  try{
    const auth=btoa(env.MIDTRANS_SERVER_KEY+":");
    const coreConfig=getCoreApiPaymentConfig(paymentId);
    if(coreConfig){
      const payload={payment_type:coreConfig.kind,transaction_details:{order_id:orderId,gross_amount:midtransGrossAmount},item_details:itemDetails,custom_field1:product.id,custom_field2:denomination.id,custom_field3:paymentId};
      if(email||whatsapp)payload.customer_details={email:email||undefined,phone:whatsapp||undefined};
      if(["qris","gopay","shopeepay"].includes(paymentId))payload.custom_expiry={expiry_duration:60,unit:"minute"};
      if(paymentId==="gopay")payload.gopay={enable_callback:true,callback_url:"https://leovbr.github.io/Leo-store/order.html?id="+encodeURIComponent(orderId)};
      if(paymentId==="shopeepay")payload.shopeepay={callback_url:"https://leovbr.github.io/Leo-store/order.html?id="+encodeURIComponent(orderId)};
      if(coreConfig.kind==="bank_transfer")payload.bank_transfer={bank:coreConfig.bank};
      if(coreConfig.kind==="echannel")payload.echannel={bill_info1:"Payment",bill_info2:"LEOOSTORE"};
      response=await fetch("https://api.sandbox.midtrans.com/v2/charge",{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json","Authorization":"Basic "+auth},body:JSON.stringify(payload)});
      midtrans=await response.json().catch(()=>({}));
      if(!response.ok||!midtrans.transaction_id){console.error("Midtrans Core API charge failed",paymentId,response.status,midtrans);if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Gagal membuat pembayaran melalui Midtrans.",stage:"midtrans-core-"+paymentId,midtransStatus:response.status},502);}
      const extracted=extractCorePaymentData(paymentId,midtrans);paymentData=extracted.data;paymentExpiryTime=extracted.expiry;paymentRedirectUrl=paymentData.redirectUrl;
      if(paymentId==="qris"){qrisUrl=paymentData.qrUrl;qrisExpiryTime=paymentExpiryTime;if(!qrisUrl){if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Midtrans belum mengembalikan gambar QRIS.",stage:"midtrans-qris-response"},502);}}
      if(["gopay","shopeepay"].includes(paymentId)&&!paymentRedirectUrl){if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Tautan aplikasi pembayaran belum tersedia dari Midtrans.",stage:"midtrans-ewallet-response"},502);}
      if(paymentId.endsWith("-va")&&paymentId!=="mandiri-va"&&!paymentData.vaNumbers.length){if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Nomor Virtual Account belum dikembalikan Midtrans.",stage:"midtrans-va-response"},502);}
      if(paymentId==="mandiri-va"&&(!paymentData.billKey||!paymentData.billerCode)){if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Kode pembayaran Mandiri belum dikembalikan Midtrans.",stage:"midtrans-mandiri-response"},502);}
    }else{
      const snapMap={dana:"dana",ovo:"ovo","danamon-va":"danamon_va","btn-va":"other_va"};
      const snapPayload={transaction_details:{order_id:orderId,gross_amount:midtransGrossAmount},item_details:itemDetails,enabled_payments:[snapMap[paymentId]||paymentId],callbacks:{finish:"https://leovbr.github.io/Leo-store/order.html?id="+encodeURIComponent(orderId)},custom_field1:product.id,custom_field2:denomination.id,custom_field3:paymentId};
      if(email||whatsapp)snapPayload.customer_details={email:email||undefined,phone:whatsapp||undefined};
      response=await fetch(MIDTRANS_SANDBOX_URL,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json","Authorization":"Basic "+auth},body:JSON.stringify(snapPayload)});
      midtrans=await response.json().catch(()=>({}));
      if(!response.ok||!midtrans.token){console.error("Midtrans Snap create transaction failed",response.status,midtrans);if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Gagal membuat transaksi pembayaran.",stage:"midtrans-snap-response",midtransStatus:response.status},502);}
      token=midtrans.token;redirectUrl=midtrans.redirect_url||null;
    }
  }catch(error){console.error("Midtrans create transaction exception",error);if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());return json({ok:false,error:"Tidak dapat terhubung ke Midtrans.",stage:"midtrans-fetch"},502);}
  try{
    const orderInsert=env.DB.prepare("INSERT INTO orders (id,customer_name,customer_email,customer_whatsapp,product_id,product_name,denomination_id,denomination_name,player_id,server_id,payment_method,subtotal,fee,discount,total,status,snap_token,snap_redirect_url,midtrans_transaction_id,qris_url,qris_expiry_time,payment_data,payment_expiry_time,payment_redirect_url,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(orderId,String(body.customerName||"").trim().slice(0,160)||"Customer",email||null,whatsapp||null,product.id,product.name,denomination.id,denomination.amount,playerId||null,server||null,paymentId,subtotal,fee,promoDiscount,total,"Menunggu Pembayaran",token,redirectUrl,midtrans.transaction_id||null,qrisUrl,qrisExpiryTime,paymentData?JSON.stringify(paymentData):null,paymentExpiryTime,paymentRedirectUrl,now,now);
    if(isRobloxOrder){const expiresAt=new Date(Date.now()+2*60*60*1000).toISOString();const credentialInsert=env.DB.prepare("INSERT INTO roblox_order_credentials (order_id,iv,ciphertext,expires_at,created_at) VALUES (?,?,?,?,?)").bind(orderId,robloxEncrypted.iv,robloxEncrypted.ciphertext,expiresAt,now);await env.DB.batch([orderInsert,credentialInsert]);}
    else await orderInsert.run();
  }catch(error){
    console.error("D1 order insert failed",error);
    if(promoReserved)await releasePromoUsage(env.DB,orderId,new Date().toISOString());
    return json({ok:false,error:"Gagal menyimpan pesanan ke database.",stage:"d1-insert"},500);
  }
  await notifyOrderEmail(env,{id:orderId,customer_name:String(body.customerName||"").trim().slice(0,160)||"Customer",customer_email:email,customer_whatsapp:whatsapp,product_name:product.name,denomination_name:denomination.amount,total,status:"Menunggu Pembayaran"},"created");
  return json({ok:true,orderId,token,redirectUrl,total,status:"Menunggu Pembayaran",transactionId:midtrans.transaction_id||null,qrisExpiryTime,qrisUrl:qrisUrl?("/api/orders/"+encodeURIComponent(orderId)+"/qris"):null,paymentData,paymentExpiryTime,paymentRedirectUrl});

}
async function handleCreateOrder(request,env){try{return await handleCreateOrderUnsafe(request,env);}catch(error){console.error("Create order unhandled exception",error);return json({ok:false,error:"Terjadi kesalahan saat membuat pesanan.",stage:"create-order-exception",message:String(error?.message||error)},500);}}

async function handleWebhook(request,env){
  if(!env.DB||!env.MIDTRANS_SERVER_KEY)return json({ok:false,error:"Payment backend belum dikonfigurasi."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"JSON tidak valid."},400);}
  if(!await verifyNotification(body,env.MIDTRANS_SERVER_KEY))return json({ok:false,error:"Signature tidak valid."},403);
  const orderId=normalizeOrderId(body.order_id);if(!orderId)return json({ok:false,error:"Order ID tidak valid."},400);
  const order=await env.DB.prepare("SELECT id,total,status,customer_name,customer_email,customer_whatsapp,product_name,denomination_name FROM orders WHERE id = ?").bind(orderId).first();
  if(!order)return json({ok:true,ignored:true});
  const notifiedGross=Math.round(Number(body.gross_amount));
  if(!Number.isFinite(notifiedGross)||notifiedGross!==Number(order.total))return json({ok:false,error:"Nominal transaksi tidak cocok."},400);
  const tx=String(body.transaction_status||"").toLowerCase(),fraud=String(body.fraud_status||"").toLowerCase();
  let status="Menunggu Pembayaran";
  if(isPaid(tx,fraud))status=MIDTRANS_ENVIRONMENT==="sandbox"?"Top Up Berhasil":(["Pesanan Diproses","Top Up Berhasil"].includes(String(order.status||""))?order.status:"Pembayaran Berhasil");
  else if(tx==="expire")status="Kadaluarsa";
  else if(tx==="cancel"||tx==="deny")status="Dibatalkan";
  const now=new Date().toISOString();
  // Never downgrade a confirmed payment because an older/retried pending or failure webhook arrives.
  const wasAlreadyPaid=["Pembayaran Berhasil","Pesanan Diproses","Top Up Berhasil"].includes(String(order.status||""));
  if(wasAlreadyPaid&&!isPaid(tx,fraud))return json({ok:true,preservedPaidStatus:true});
  await env.DB.prepare("UPDATE orders SET status=?,midtrans_transaction_id=?,midtrans_status=?,updated_at=? WHERE id=?").bind(status,body.transaction_id||null,tx,now,orderId).run();
  // Keep webhook acknowledgement independent from optional promo/email/push integrations.
  if(isPaid(tx,fraud)&&!wasAlreadyPaid){
    await notifyOrderEmail(env,{...order,total:order.total,status},"paid_admin");
    await notifyOrderEmail(env,{...order,total:order.total,status},"paid");
    try{await sendPushToCustomer(env,order.customer_email,{title:"Pembayaran berhasil",body:"Pesanan "+order.id+" kamu sudah berhasil dibayar.",url:"/Leo-store/order.html?order="+encodeURIComponent(order.id),tag:"order-"+order.id});}
    catch(error){console.error("Customer payment push failed",String(error?.message||error));}
  }
  return json({ok:true});
}


async function ensureAdminSettingsTable(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS admin_settings (setting_key TEXT PRIMARY KEY, setting_value TEXT NOT NULL, updated_at TEXT NOT NULL)").run();
}

async function handleAdminOrderReset(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid atau sudah berakhir. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"Konfirmasi reset tidak valid."},400);}
  if(body?.confirm!==true)return json({ok:false,error:"Konfirmasi reset wajib diberikan."},400);
  await ensureAdminSettingsTable(env.DB);
  const resetAt=new Date().toISOString();
  await env.DB.prepare("INSERT INTO admin_settings (setting_key,setting_value,updated_at) VALUES ('orders_stats_reset_at',?,?) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=excluded.updated_at").bind(resetAt,resetAt).run();
  return json({ok:true,resetAt,deleted:{orders:0}});
}
async function handleAdminOrders(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid atau sudah berakhir. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  await ensureOrderTable(env.DB);
  await ensureAdminSettingsTable(env.DB);
  const setting=await env.DB.prepare("SELECT setting_value FROM admin_settings WHERE setting_key='orders_stats_reset_at'").first();
  const resetAt=String(setting?.setting_value||"");
  const url=new URL(request.url);
  const limit=Math.max(1,Math.min(100,Number(url.searchParams.get("limit"))||50));
  const before=String(url.searchParams.get("before")||"").trim();
  const conditions=[];
  const values=[];
  if(resetAt){conditions.push("created_at >= ?");values.push(resetAt);}
  if(before){conditions.push("created_at < ?");values.push(before);}
  const where=conditions.length?" WHERE "+conditions.join(" AND "):"";
  const rows=await env.DB.prepare("SELECT id AS orderId,product_id AS productId,product_name AS productName,denomination_id AS denominationId,denomination_name AS denomination,player_id AS playerId,server_id AS server,payment_method AS paymentId,subtotal,fee,discount,total,status,midtrans_transaction_id AS transactionId,midtrans_status AS rawStatus,customer_email AS email,customer_whatsapp AS whatsapp,created_at AS createdAt,updated_at AS updatedAt FROM orders"+where+" ORDER BY created_at DESC LIMIT ?").bind(...values,limit).all();
  return json({ok:true,orders:rows.results||[],count:(rows.results||[]).length,resetAt:resetAt||null});
}
async function handleAdminReviews(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid atau sudah berakhir. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  await ensureOrderTable(env.DB);await ensureOrderReviewTable(env.DB);
  const rows=await env.DB.prepare("SELECT r.order_id AS orderId,r.review_number AS reviewNumber,r.rating,r.comment,r.created_at AS createdAt,r.display_name AS displayName,o.product_name AS productName,o.denomination_name AS denomination,o.created_at AS transactionCreatedAt,o.total,o.status FROM order_reviews r INNER JOIN orders o ON o.id=r.order_id ORDER BY r.created_at DESC LIMIT 200").all();
  return json({ok:true,items:(rows.results||[]).map(row=>({...row,displayName:row.displayName==="Pelanggan LEOOSTORE"?"Pelanggan LEOOSTORE.id":row.displayName}))});
}
async function handleAdminReviewDelete(request,env){
  const user=await verifyPushUser(request);
  if(!user)return json({ok:false,error:"Sesi tidak valid atau sudah berakhir. Login kembali."},401);
  if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,error:"Permintaan hapus tidak valid."},400);}
  const orderId=normalizeOrderId(body?.orderId);
  if(!orderId)return json({ok:false,error:"ID transaksi tidak valid."},400);
  await ensureOrderReviewTable(env.DB);
  const deleted=await env.DB.prepare("DELETE FROM order_reviews WHERE order_id=?").bind(orderId).run();
  if(Number(deleted?.meta?.changes||0)!==1)return json({ok:false,error:"Ulasan tidak ditemukan atau sudah dihapus."},404);
  return json({ok:true,deleted:true,orderId});
}
async function handleGetQrisImage(request,env,orderId){
  if(!env.DB||!env.MIDTRANS_SERVER_KEY)return json({ok:false,error:"Payment backend belum dikonfigurasi."},503);
  const id=normalizeOrderId(orderId);if(!id)return json({ok:false,error:"Order ID tidak valid."},400);
  await ensureOrderTable(env.DB);
  const order=await env.DB.prepare("SELECT payment_method,status,qris_url,qris_expiry_time FROM orders WHERE id=?").bind(id).first();
  if(!order)return json({ok:false,error:"Pesanan tidak ditemukan."},404);
  if(order.payment_method!=="qris"||!order.qris_url)return json({ok:false,error:"QRIS tidak tersedia untuk pesanan ini."},404);
  // Keep the QR image accessible as a historical receipt after expiry or payment status changes.
  let qrUrl;try{qrUrl=new URL(order.qris_url);}catch{return json({ok:false,error:"Alamat QRIS tidak valid."},502);}
  if(qrUrl.protocol!=="https:"||!["api.sandbox.midtrans.com","api.midtrans.com"].includes(qrUrl.hostname))return json({ok:false,error:"Sumber QRIS tidak valid."},502);
  const auth=btoa(env.MIDTRANS_SERVER_KEY+":");
  let imageResponse;
  try{imageResponse=await fetch(qrUrl.toString(),{headers:{"Accept":"image/png","Authorization":"Basic "+auth}});}
  catch(error){console.error("Midtrans QRIS image fetch failed",String(error?.message||error));return json({ok:false,error:"Gambar QRIS belum dapat dimuat."},502);}
  if(!imageResponse.ok){console.error("Midtrans QRIS image returned",imageResponse.status);return json({ok:false,error:"Gambar QRIS dari Midtrans gagal dimuat."},502);}
  const download=new URL(request.url).searchParams.get("download")==="1";
  const filename="LEOOSTORE-"+id+"-QRIS.png";
  return new Response(imageResponse.body,{status:200,headers:{
    ...corsHeaders(ALLOWED_ORIGIN),
    "content-type":imageResponse.headers.get("content-type")||"image/png",
    "content-disposition":(download?"attachment":"inline")+'; filename="'+filename+'"',
    "cache-control":"no-store"
  }});
}
async function handleGetOrder(env,orderId){if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);const id=normalizeOrderId(orderId);if(!id)return json({ok:false,error:"Order ID tidak valid."},400);await ensureOrderTable(env.DB);await ensureOrderReviewTable(env.DB);const order=await env.DB.prepare("SELECT id AS orderId,product_id AS productId,product_name AS productName,denomination_id AS denominationId,denomination_name AS denomination,player_id AS playerId,server_id AS server,payment_method AS paymentId,subtotal,fee,discount,total,status,midtrans_transaction_id AS transactionId,midtrans_status AS rawStatus,snap_token AS token,snap_redirect_url AS redirectUrl,qris_expiry_time AS qrisExpiryTime,qris_url AS qrisImageUrl,payment_data AS paymentDataRaw,payment_expiry_time AS paymentExpiryTime,payment_redirect_url AS paymentRedirectUrl,customer_email AS email,customer_whatsapp AS whatsapp,created_at AS createdAt,updated_at AS updatedAt FROM orders WHERE id=?").bind(id).first();if(!order)return json({ok:false,error:"Order tidak ditemukan."},404);if(MIDTRANS_ENVIRONMENT==="sandbox"&&order.status==="Pembayaran Berhasil"){const simulatedAt=new Date().toISOString();await env.DB.prepare("UPDATE orders SET status=?,updated_at=? WHERE id=? AND status=?").bind("Top Up Berhasil",simulatedAt,id,"Pembayaran Berhasil").run();order.status="Top Up Berhasil";order.updatedAt=simulatedAt;}try{order.paymentData=order.paymentDataRaw?JSON.parse(order.paymentDataRaw):null;}catch{order.paymentData=null;}delete order.paymentDataRaw;try{const catalog=await getLiveCatalog();for(const game of catalog.values()){if(game.denominations.some(item=>String(item.id)===String(order.denominationId||order.productId))){order.gameImage=game.image||game.icon||"";order.gameName=game.name||order.productName;order.gameBanner=game.banner||"";break;}}}catch(error){console.warn("Order game image lookup skipped",String(error?.message||error));}if(order.paymentId==="qris"){order.qrisUrl="/api/orders/"+encodeURIComponent(id)+"/qris";order.qrisDownloadUrl=order.qrisUrl+"?download=1";}order.review=await env.DB.prepare("SELECT rating,comment,created_at AS createdAt FROM order_reviews WHERE order_id=?").bind(id).first()||null;return json({ok:true,order,reviewEnabled:true});}


function getJakartaPeriodStart(period,now=new Date()){
  const shifted=new Date(now.getTime()+7*60*60*1000);
  let year=shifted.getUTCFullYear(),month=shifted.getUTCMonth(),day=shifted.getUTCDate();
  if(period==="week"){const weekday=new Date(Date.UTC(year,month,day)).getUTCDay();day-=((weekday+6)%7);}
  if(period==="month")day=1;
  return new Date(Date.UTC(year,month,day)-7*60*60*1000).toISOString();
}
function maskLeaderboardIdentity(email,whatsapp){
  const value=String(email||"").trim().split("@")[0];
  if(value){
    if(value.length<=2)return value.charAt(0)+"***";
    return value.slice(0,2)+"***"+value.slice(-1);
  }
  const digits=String(whatsapp||"").replace(/\D/g,"");
  return "Pelanggan ••••"+digits.slice(-4);
}
async function handleLeaderboard(env,url){
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const period=String(url.searchParams.get("period")||"today");
  if(!["today","week","month"].includes(period))return json({ok:false,error:"Periode leaderboard tidak valid."},400);
  await ensureOrderTable(env.DB);
  const since=getJakartaPeriodStart(period);
  const identity="CASE WHEN trim(COALESCE(customer_whatsapp,''))<>'' THEN lower(replace(replace(replace(replace(replace(replace(customer_whatsapp,'+',''),' ',''),'-',''),'(',''),')',''),'.','')) ELSE lower(trim(COALESCE(customer_email,''))) END";
  const rows=await env.DB.prepare("SELECT "+identity+" AS customerKey, MAX(customer_email) AS email, MAX(customer_whatsapp) AS whatsapp, COUNT(*) AS transactionCount, MAX(updated_at) AS lastPaidAt FROM orders WHERE status='Pembayaran Berhasil' AND updated_at>=? GROUP BY customerKey ORDER BY transactionCount DESC,lastPaidAt ASC LIMIT 50").bind(since).all();
  const entries=(rows.results||[]).filter(row=>row.customerKey).map(row=>({label:maskLeaderboardIdentity(row.email,row.whatsapp),transactionCount:Number(row.transactionCount)||0,lastPaidAt:row.lastPaidAt||null}));
  return json({ok:true,period,since,ranking:"successful_transaction_count",entries});
}


async function ensurePushTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS push_subscriptions (endpoint TEXT PRIMARY KEY, subscription_json TEXT NOT NULL, customer_key TEXT, subscriber_id TEXT, subscriber_role TEXT NOT NULL DEFAULT 'customer', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)").run();
  await db.prepare("ALTER TABLE push_subscriptions ADD COLUMN subscriber_id TEXT").run().catch(()=>{});
  await db.prepare("ALTER TABLE push_subscriptions ADD COLUMN subscriber_role TEXT NOT NULL DEFAULT 'customer'").run().catch(()=>{});
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_push_subscriptions_customer ON push_subscriptions(customer_key)").run();
  await db.prepare("CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(subscriber_id,subscriber_role)").run();
}
function handlePushPublicKey(env) {
  const key=String(env.VAPID_PUBLIC_KEY||"").trim();
  if(!key) return json({ok:false,error:"Web Push belum dikonfigurasi di Cloudflare."},503);
  return json({ok:true,publicKey:key});
}
async function verifyPushUser(request) {
  const authorization=String(request.headers.get("Authorization")||"");
  const token=authorization.startsWith("Bearer ")?authorization.slice(7):"";
  if(!token) return null;
  try {
    const response=await fetch(SUPABASE_URL+"/auth/v1/user",{headers:{"apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+token}});
    if(!response.ok) return null;
    const user=await response.json();
    if(!user?.id || user.is_anonymous) return null;
    return user;
  } catch { return null; }
}
const PUSH_ADMIN_UID = "3939553f-ef8d-4295-8f2f-39c86ce9ed20";
async function handlePushSubscribe(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid. Masuk kembali lalu aktifkan notifikasi."},401);
  let body; try { body=await request.json(); } catch { return json({ok:false,error:"JSON tidak valid."},400); }
  const sub=body?.subscription;
  if(!sub || typeof sub.endpoint!=="string" || !sub.endpoint.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) return json({ok:false,error:"Subscription perangkat tidak valid."},400);
  if(sub.endpoint.length>2048 || JSON.stringify(sub).length>10000) return json({ok:false,error:"Subscription terlalu besar."},400);
  const role=user.id===PUSH_ADMIN_UID?"admin":"customer";
  const customerKey=String(user.email||"").trim().toLowerCase().slice(0,180)||null;
  const now=new Date().toISOString();
  await ensurePushTable(env.DB);
  await env.DB.prepare("INSERT INTO push_subscriptions(endpoint,subscription_json,customer_key,subscriber_id,subscriber_role,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET subscription_json=excluded.subscription_json,customer_key=excluded.customer_key,subscriber_id=excluded.subscriber_id,subscriber_role=excluded.subscriber_role,updated_at=excluded.updated_at").bind(sub.endpoint,JSON.stringify(sub),customerKey,user.id,role,now,now).run();
  return json({ok:true,saved:true,role});
}
async function handlePushTest(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
  if(user.id!==PUSH_ADMIN_UID) return json({ok:false,error:"Tes notifikasi hanya tersedia untuk akun admin."},403);
  await ensurePushTable(env.DB);
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions WHERE subscriber_id=? AND subscriber_role='admin'").bind(user.id).all();
  let sent=0,failed=0;
  for(const row of rows.results||[]) {
    let sub; try{sub=JSON.parse(row.subscription_json);}catch{failed++;continue;}
    if(await sendWebPush(env,sub,{title:"Tes Notifikasi LEOOSTORE",body:"Berhasil! Perangkat admin dapat menerima Web Push.",url:"/Leo-store/notifikasi.html",tag:"leoostore-push-test"})) sent++; else failed++;
  }
  return json({ok:true,targeted:(rows.results||[]).length,sent,failed});
}
async function handleAdminPushBroadcast(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
  if(user.id!==PUSH_ADMIN_UID) return json({ok:false,error:"Akses khusus admin."},403);
  let body; try { body=await request.json(); } catch { return json({ok:false,error:"JSON tidak valid."},400); }
  const title=String(body?.title||"").replace(/[<>]/g,"").trim().slice(0,80);
  const message=String(body?.body||"").replace(/[<>]/g,"").trim().slice(0,180);
  let target=String(body?.url||"/Leo-store/").trim();
  if(!title || !message) return json({ok:false,error:"Judul dan isi notifikasi wajib diisi."},400);
  if(!target.startsWith("/Leo-store/") && !target.startsWith("https://leovbr.github.io/Leo-store/")) target="/Leo-store/";
  if(!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY || !env.VAPID_SUBJECT) return json({ok:false,error:"Konfigurasi VAPID belum lengkap di Cloudflare."},503);
  await ensurePushTable(env.DB);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS push_broadcasts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, target_url TEXT NOT NULL, targeted INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, admin_id TEXT NOT NULL, created_at TEXT NOT NULL)").run();
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions WHERE subscriber_role='customer' OR subscriber_role IS NULL OR subscriber_role=''").all();
  let sent=0,failed=0;
  for(const row of rows.results||[]) {
    let subscription;
    try { subscription=JSON.parse(row.subscription_json); } catch { failed++; continue; }
    if(await sendWebPush(env,subscription,{title,body:message,url:target,tag:"leo-broadcast-"+Date.now()})) sent++; else failed++;
  }
  const targeted=(rows.results||[]).length;
  const createdAt=new Date().toISOString();
  await env.DB.prepare("INSERT INTO push_broadcasts(title,body,target_url,targeted,sent,failed,admin_id,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(title,message,target,targeted,sent,failed,user.id,createdAt).run();
  return json({ok:true,targeted,sent,failed,createdAt});
}
async function handleAdminPushDiagnostics(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
  if(user.id!==PUSH_ADMIN_UID) return json({ok:false,error:"Akses khusus admin."},403);
  await ensurePushTable(env.DB);
  const total=await env.DB.prepare("SELECT COUNT(*) AS count FROM push_subscriptions").first();
  const roles=await env.DB.prepare("SELECT COALESCE(NULLIF(subscriber_role,''),'(kosong)') AS role, COUNT(*) AS count FROM push_subscriptions GROUP BY COALESCE(NULLIF(subscriber_role,''),'(kosong)') ORDER BY role").all();
  const recent=await env.DB.prepare("SELECT COUNT(*) AS count FROM push_subscriptions WHERE updated_at >= ?").bind(new Date(Date.now()-7*24*60*60*1000).toISOString()).first();
  return json({ok:true,total:Number(total?.count||0),roles:roles.results||[],updatedLast7Days:Number(recent?.count||0)});
}
async function handleAdminPushHistory(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
  if(user.id!==PUSH_ADMIN_UID) return json({ok:false,error:"Akses khusus admin."},403);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS push_broadcasts (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, target_url TEXT NOT NULL, targeted INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, admin_id TEXT NOT NULL, created_at TEXT NOT NULL)").run();
  const rows=await env.DB.prepare("SELECT id,title,body,target_url,targeted,sent,failed,created_at FROM push_broadcasts ORDER BY id DESC LIMIT 30").all();
  return json({ok:true,items:rows.results||[]});
}
async function handlePushUnsubscribe(request,env) {
  if(!env.DB) return json({ok:false,error:"Database belum dikonfigurasi."},503);
  const user=await verifyPushUser(request);
  if(!user) return json({ok:false,error:"Login tidak valid."},401);
  let body; try { body=await request.json(); } catch { return json({ok:false,error:"JSON tidak valid."},400); }
  const endpoint=String(body?.endpoint||"");
  if(!endpoint.startsWith("https://") || endpoint.length>2048) return json({ok:false,error:"Endpoint tidak valid."},400);
  await ensurePushTable(env.DB);
  await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint=? AND subscriber_id=?").bind(endpoint,user.id).run();
  return json({ok:true,removed:true});
}
async function sendWebPush(env,subscription,payload) {
  if(!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY || !env.VAPID_SUBJECT) {
    console.warn("Web Push skipped: VAPID variables are not configured."); return false;
  }
  webpush.setVapidDetails(String(env.VAPID_SUBJECT),String(env.VAPID_PUBLIC_KEY),String(env.VAPID_PRIVATE_KEY));
  try {
    await webpush.sendNotification(subscription,JSON.stringify(payload),{TTL:86400,urgency:"normal"});
    return true;
  } catch(error) {
    const status=Number(error?.statusCode||0);
    if(status===404 || status===410) await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint=?").bind(subscription.endpoint).run().catch(()=>{});
    console.error("Web Push delivery failed",status,String(error?.message||error));
    return false;
  }
}

async function sendPushToCustomer(env,customerKey,payload) {
  const key=String(customerKey||"").trim().toLowerCase();
  if(!key || !env.DB) return {sent:0};
  await ensurePushTable(env.DB);
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions WHERE lower(customer_key)=?").bind(key).all();
  let sent=0; for(const row of rows.results||[]) { let sub; try{sub=JSON.parse(row.subscription_json);}catch{continue;} if(await sendWebPush(env,sub,payload)) sent++; }
  return {sent};
}
async function sendPushToUserId(env,userId,payload) {
  if(!userId || !env.DB) return {sent:0};
  await ensurePushTable(env.DB);
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions WHERE subscriber_id=? AND subscriber_role='customer'").bind(String(userId)).all();
  let sent=0; for(const row of rows.results||[]) { let sub; try{sub=JSON.parse(row.subscription_json);}catch{continue;} if(await sendWebPush(env,sub,payload)) sent++; }
  return {sent};
}
async function sendPushToAdmins(env,payload) {
  if(!env.DB) return {sent:0};
  await ensurePushTable(env.DB);
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions WHERE subscriber_role='admin'").all();
  let sent=0; for(const row of rows.results||[]) { let sub; try{sub=JSON.parse(row.subscription_json);}catch{continue;} if(await sendWebPush(env,sub,payload)) sent++; }
  return {sent};
}
async function handlePushEvent(request,env) {
  const expected=String(env.PUSH_EVENT_TOKEN||"");
  if(!expected) return json({ok:false,error:"Push event belum dikonfigurasi."},503);
  if(request.headers.get("Authorization")!=="Bearer "+expected) return json({ok:false,error:"Akses ditolak."},401);
  let body; try{body=await request.json();}catch{return json({ok:false,error:"JSON tidak valid."},400);}
  const eventName=String(body.event_type||body.type||"");
  const type=body.table==="store_chat_messages"?"chat":body.table==="store_promos"?"promo":eventName;
  if(!["chat","promo"].includes(type)) return json({ok:false,error:"Jenis event tidak didukung."},400);
  const record=body.record||body.data?.record||body;
  const title=type==="chat"?"Pesan chat baru":"Promo terbaru di LEOOSTORE";
  const fallback=type==="chat"?"Ada pesan baru di chat LEOOSTORE.":"Cek promo terbaru di LEOOSTORE.";
  const text=type==="chat"?fallback:String(body.message||fallback).replace(/[<>]/g,"").slice(0,160);
  if(type==="promo") {
    if(record.is_active!==true) return json({ok:true,ignored:true,reason:"promo_not_active"});
    const now=Date.now();
    if(record.starts_at && Date.parse(record.starts_at)>now) return json({ok:true,ignored:true,reason:"promo_not_started"});
    if(record.ends_at && Date.parse(record.ends_at)<now) return json({ok:true,ignored:true,reason:"promo_expired"});
    const result=await sendPushToAll(env,{title,body:text,url:"/Leo-store/",tag:"promo-"+String(record.id||Date.now())});
    return json({ok:true,...result});
  }
  const conversationId=String(record.conversation_id||"").trim();
  const senderRole=String(record.sender_role||"").trim().toLowerCase();
  if(!conversationId || !["customer","admin"].includes(senderRole)) return json({ok:false,error:"Data event chat tidak lengkap."},400);
  await ensurePushTable(env.DB);
  let result;
  if(senderRole==="customer") result=await sendPushToAdmins(env,{title,body:text,url:"/Leo-store/admin-chat.html",tag:"chat-"+conversationId});
  else {
    const row=await env.DB.prepare("SELECT customer_id FROM store_chat_conversations WHERE id=?").bind(conversationId).first();
    result=row?.customer_id?await sendPushToUserId(env,row.customer_id,{title:"Balasan admin LEOOSTORE",body:text,url:"/Leo-store/chat-admin.html",tag:"chat-"+conversationId}):{sent:0};
  }
  return json({ok:true,...result});
}

async function sendPushToAll(env,payload) {
  if(!env.DB) return {sent:0,failed:0};
  await ensurePushTable(env.DB);
  const rows=await env.DB.prepare("SELECT endpoint,subscription_json FROM push_subscriptions").all();
  let sent=0,failed=0;
  for(const row of rows.results||[]) {
    let subscription; try { subscription=JSON.parse(row.subscription_json); } catch { failed++; continue; }
    if(await sendWebPush(env,subscription,payload)) sent++; else failed++;
  }
  return {sent,failed};
}

async function handlePublicGameSales(env){
  if(!env.DB)return json({ok:false,error:"Database belum dikonfigurasi."},503);
  await ensureOrderTable(env.DB);
  const rows=await env.DB.prepare("SELECT product_id AS gameSlug,COUNT(*) AS count FROM orders WHERE status IN ('Pembayaran Berhasil','Pesanan Diproses','Top Up Berhasil') GROUP BY product_id").all();
  const counts={};
  for(const row of rows.results||[])counts[String(row.gameSlug||"")]=Number(row.count)||0;
  return new Response(JSON.stringify({ok:true,counts}),{status:200,headers:{...corsHeaders(ALLOWED_ORIGIN),"cache-control":"public, max-age=60, s-maxage=60"}});
}

const ASSET_ALLOWED_FOLDERS=new Set(["library","product-icons","currency-icons","game-icons","game-banners","banners"]);
const ASSET_ALLOWED_TYPES=new Map([["image/jpeg","jpg"],["image/png","png"],["image/webp","webp"],["image/gif","gif"]]);
const ASSET_MAX_BYTES=50*1024*1024;
async function handleAdminAssetUpload(request,env,url){
 const user=await verifyPushUser(request);
 if(!user)return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
 if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
 if(!env.ASSETS_BUCKET)return json({ok:false,code:"ASSET_STORAGE_NOT_CONFIGURED",error:"Bucket R2 belum dikonfigurasi."},503);
 let base=String(env.R2_PUBLIC_BASE_URL||"").trim();
 while(base.endsWith("/"))base=base.slice(0,-1);
 let parsedBase;try{parsedBase=new URL(base);}catch{return json({ok:false,code:"ASSET_STORAGE_NOT_CONFIGURED",error:"R2_PUBLIC_BASE_URL belum dikonfigurasi."},503);}
 if(parsedBase.protocol!=="https:")return json({ok:false,code:"ASSET_STORAGE_NOT_CONFIGURED",error:"R2_PUBLIC_BASE_URL harus menggunakan HTTPS."},503);
 const folder=String(url.searchParams.get("folder")||"");
 if(!ASSET_ALLOWED_FOLDERS.has(folder))return json({ok:false,error:"Folder aset tidak diizinkan."},400);
 const type=String(request.headers.get("Content-Type")||"").split(";")[0].trim().toLowerCase();
 const ext=ASSET_ALLOWED_TYPES.get(type);
 if(!ext)return json({ok:false,error:"Format gambar harus JPG, PNG, WebP, atau GIF."},415);
 const declared=Number(request.headers.get("Content-Length")||0);
 if(declared>ASSET_MAX_BYTES)return json({ok:false,error:"Ukuran gambar maksimal 50 MB."},413);
 const body=await request.arrayBuffer();
 if(!body.byteLength||body.byteLength>ASSET_MAX_BYTES)return json({ok:false,error:"Ukuran gambar tidak valid atau melebihi 50 MB."},413);
 const key="assets/"+folder+"/"+Date.now()+"-"+crypto.randomUUID()+"."+ext;
 try{
  await env.ASSETS_BUCKET.put(key,body,{httpMetadata:{contentType:type,cacheControl:"public, max-age=31536000, immutable"},customMetadata:{uploadedBy:user.id}});
  return json({ok:true,key,url:base+"/"+key,bytes:body.byteLength});
 }catch(error){
  console.error("R2 asset upload failed",String(error?.message||error));
  return json({ok:false,error:"Gagal menyimpan gambar ke R2."},502);
 }
}
async function handleAdminAssetDelete(request,env){
 const user=await verifyPushUser(request);
 if(!user)return json({ok:false,error:"Login tidak valid. Masuk kembali."},401);
 if(user.id!==PUSH_ADMIN_UID)return json({ok:false,error:"Akses khusus admin."},403);
 if(!env.ASSETS_BUCKET)return json({ok:false,error:"Bucket R2 belum dikonfigurasi."},503);
 let body;try{body=await request.json();}catch{return json({ok:false,error:"JSON tidak valid."},400);}
 const key=String(body?.key||""),parts=key.split("/");
 const name=parts[2]||"";
 const safe=parts.length===3&&parts[0]==="assets"&&ASSET_ALLOWED_FOLDERS.has(parts[1])&&/^[A-Za-z0-9._-]+$/.test(name)&&[".jpg",".png",".webp",".gif"].some(ext=>name.toLowerCase().endsWith(ext))&&!key.includes("..");
 if(!safe)return json({ok:false,error:"Key aset tidak valid."},400);
 try{await env.ASSETS_BUCKET.delete(key);return json({ok:true,key});}
 catch(error){console.error("R2 asset delete failed",String(error?.message||error));return json({ok:false,error:"Gagal menghapus gambar dari R2."},502);}
}
export default {async fetch(request,env){const origin=corsOrigin(request);if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":origin,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"Content-Type, Authorization","access-control-max-age":"86400","vary":"Origin"}});const url=new URL(request.url);try{if(url.pathname==="/api/admin/assets/upload"&&request.method==="POST")return handleAdminAssetUpload(request,env,url);if(url.pathname==="/api/admin/assets/delete"&&request.method==="POST")return handleAdminAssetDelete(request,env);if(url.pathname==="/api/push/public-key"&&request.method==="GET")return handlePushPublicKey(env);
if(url.pathname==="/api/push/subscribe"&&request.method==="POST")return handlePushSubscribe(request,env);
if(url.pathname==="/api/push/test"&&request.method==="POST")return handlePushTest(request,env);
if(url.pathname==="/api/admin/push/broadcast"&&request.method==="POST")return handleAdminPushBroadcast(request,env);
if(url.pathname==="/api/admin/push/history"&&request.method==="GET")return handleAdminPushHistory(request,env);
if(url.pathname==="/api/admin/push/diagnostics"&&request.method==="GET")return handleAdminPushDiagnostics(request,env);
if(url.pathname==="/api/push/unsubscribe"&&request.method==="POST")return handlePushUnsubscribe(request,env);
if(url.pathname==="/api/push/event"&&request.method==="POST")return handlePushEvent(request,env);
if(url.pathname==="/api/admin/melo/profile"&&request.method==="GET")return handleMeloProfile(request,env);if(url.pathname==="/health"&&request.method==="GET")return json({ok:true,service:"LEOOSTORE Payment API",environment:MIDTRANS_ENVIRONMENT});if(url.pathname==="/api/orders"&&request.method==="GET")return json({ok:true,service:"LEOOSTORE Payment API",endpoint:"orders",method:"POST",message:"Endpoint aktif. Gunakan POST untuk membuat pembayaran."});if(url.pathname==="/api/leaderboard"&&request.method==="GET")return handleLeaderboard(env,url);if(url.pathname==="/api/game-sales"&&request.method==="GET")return handlePublicGameSales(env);if(url.pathname==="/api/reviews"&&request.method==="GET")return handlePublicReviews(env,url);


if(url.pathname==="/api/admin/roblox-credentials/reveal"&&request.method==="POST")return handleRevealRobloxCredential(request,env);if(url.pathname==="/api/admin/orders/reset"&&request.method==="POST")return handleAdminOrderReset(request,env);if(url.pathname==="/api/admin/reviews"&&request.method==="GET")return handleAdminReviews(request,env);if(url.pathname==="/api/admin/reviews/delete"&&request.method==="POST")return handleAdminReviewDelete(request,env);if(url.pathname==="/api/admin/orders"&&request.method==="GET")return handleAdminOrders(request,env);if(url.pathname==="/api/orders"&&request.method==="POST")return handleCreateOrder(request,env);if(url.pathname==="/api/midtrans/webhook"&&request.method==="POST")return handleWebhook(request,env);const reviewMatch=url.pathname.match(/^\/api\/orders\/([^/]+)\/review$/);if(reviewMatch&&request.method==="POST")return handleSubmitOrderReview(request,env,decodeURIComponent(reviewMatch[1]));const qrisMatch=url.pathname.match(/^\/api\/orders\/([^/]+)\/qris$/);if(qrisMatch&&request.method==="GET")return handleGetQrisImage(request,env,decodeURIComponent(qrisMatch[1]));const m=url.pathname.match(/^\/api\/orders\/([^/]+)$/);if(m&&request.method==="GET")return handleGetOrder(env,decodeURIComponent(m[1]));return json({ok:false,error:"Endpoint tidak ditemukan."},404);}catch(error){console.error("Worker error",error);return json({ok:false,error:"Terjadi kesalahan server."},500);}},async scheduled(controller,env){try{const result=await cleanupExpiredRobloxCredentials(env.DB);console.log("Expired Roblox credentials cleanup",result.deleted);}catch(error){console.error("Expired Roblox credentials cleanup failed",String(error?.message||error));}}};