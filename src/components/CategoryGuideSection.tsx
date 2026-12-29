import { BookOpen } from "lucide-react";
import type { SimulatorCategory } from "@/components/Header";

interface CategoryGuideSectionProps {
  category: SimulatorCategory;
}

export function CategoryGuideSection({ category }: CategoryGuideSectionProps) {
  if (category === "aircons") {
    return (
      <section
        id="guide"
        aria-labelledby="guide-heading"
        className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="guide-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            エアコンの選び方・畳数別の省エネ損益分岐ガイド
          </h2>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          <div>
            <h3 className="font-bold text-ink-primary">
              1. エアコン選びで外せない3つのポイント
            </h3>
            <p className="mt-1.5">
              エアコンは10年以上使う大型家電のため、①設置する部屋の広さ（6畳・10畳・14畳）と気密性に合った冷暖房能力を選ぶこと、②本体価格だけでなく標準取付工事費と10年間の電気代（JIS期間消費電力量）を合算した実質総額で比較すること、③既存の電源電圧（100V／200V）とコンセント形状（平行・アイエル・タンデム・エルバー）を事前確認することの3点が重要です。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              2. 6畳用と14畳用で「省エネ投資」の結論は真逆になる
            </h3>
            <p className="mt-1.5">
              寝室などの6畳用はスタンダード機種同士の期間消費電力量差が小さく、初期価格の安いモデル（RAS-AJ2226S等）が10年総額でも有利になりやすいです。一方、家族が集まるリビングの14畳用（200V）では、エントリー機（1,544kWh/年）と省エネ上位機（1,036〜1,146kWh/年）で年間約400〜500kWh（10年間で¥120,000〜¥157,000相当）の電気代差が生まれるため、本体が高くても省エネ達成率100%以上の機種（MSZ-ZXV4026S等）が10年総額で逆転しやすくなります。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              3. 当シミュレーターの計算前提条件
            </h3>
            <p className="mt-1.5">
              各メーカー公式のJIS C 9612:2013「期間消費電力量（kWh/年）」に使用頻度係数と電気代単価（初期値31円/kWh）・使用年数を掛けて電気代総額を算出し、本体参考価格および標準取付工事費目安（ON/OFF切替可）と合算しています。電圧切替や配管延長などの追加工事費・既存機リサイクル料は含まれないため、購入前に見積もり条件とあわせてご確認ください。
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (category === "vacuums") {
    return (
      <section
        id="guide"
        aria-labelledby="guide-heading"
        className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="guide-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            コードレス掃除機の選び方・消耗品と充電電気代の比較ガイド
          </h2>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          <div>
            <h3 className="font-bold text-ink-primary">
              1. コードレス掃除機選びの3つのポイント
            </h3>
            <p className="mt-1.5">
              コードレス掃除機は充電電気代が年間数十〜百円台と小さいため、実質総額（TCO）は「本体価格」と「紙パック・ドック用パックなどの消耗品費」で決まります。失敗しないためには、①ゴミ捨ての手軽さ（ダストカップ水洗い不要の紙パック式か、消耗品ゼロのサイクロン式か）、②毎日片手で取り回せる軽量さ（1.5kg以下が目安）か広い部屋向けの運転時間・吸引力か、③自動ゴミ収集ドックの利便性と専用パックの年間コストが見合うかの3点を比べるのが重要です。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              2. サイクロン式 vs 紙パック式・1万円未満 vs 1万円以上の違い
            </h3>
            <p className="mt-1.5">
              サイクロン式は定期的な紙パック代がかからないため長期のランニングコストは最安クラスですが、ゴミ捨て時のホコリ舞いやフィルター洗浄の手間があります。紙パック式や自動ゴミ収集ドック付きモデルは年間1,500〜3,000円前後の消耗品費がかかる一方、ゴミに触れずに清潔に捨てられるのが大きなメリットです。また、1万円未満の定番モデルはサブ機や一人暮らしの総額を抑えるのに優れ、1万円以上の価格.com上位モデルは自走パワーヘッド・軽量カーボン・緑色LEDライト・長時間バッテリーによる掃除効率の高さで差がつきます。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              3. 当シミュレーターの計算前提条件
            </h3>
            <p className="mt-1.5">
              各メーカー公開仕様の標準モード連続運転時間・充電時間・充電時電力量および純正紙パック等の参考価格をもとに、「年間掃除時間 → 年間充電回数 → 電気代総額」「年間消耗品費目安 × 使用年数」を算出し、本体参考価格と合算しています。強モードの使用比率やバッテリー経年劣化、ゴミの量によるパック交換頻度により実際のコストは変動するため、目安値としてご活用ください。
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (category === "earbuds") {
    return (
      <section
        id="guide"
        aria-labelledby="guide-heading"
        className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="guide-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            ワイヤレスイヤホンの選び方・買い替え込みコスパガイド
          </h2>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          <div>
            <h3 className="font-bold text-ink-primary">
              1. 完全ワイヤレスイヤホン選びの3つのポイント
            </h3>
            <p className="mt-1.5">
              完全ワイヤレスイヤホンは充電電気代が年数十円以下と極小な一方、内蔵リチウムイオン電池が消耗品として劣化します。失敗しないためには、①利用環境に合った形状（遮音性重視のカナル型／圧迫感の少ないインナーイヤー／ながら聴きのオープンイヤー）を決めること、②本体価格だけでなく単体連続再生時間から見た「バッテリー持ち（充電サイクルの少なさ）」を比べること、③スマホの対応コーデック（iPhoneならAAC、AndroidならLDAC等）や防水等級（IP55以上なら汗・水洗いも安心）を確認することの3点が重要です。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              2. 1万円以上と1万円未満の損益分岐点・使い分け
            </h3>
            <p className="mt-1.5">
              1万円未満のモデルは初期価格が抑えやすく、バッテリー劣化や片耳紛失時の買い替え負担も小さいため、長期TCO（実質総額）では有利になりやすいのが特徴です。とくに単体10〜12時間再生のモデル（Soundcore P40i / P42i / P30i や Victor HA-A30T2 等）は充放電回数を抑えられます。一方、1万円以上のモデル（EAH-AZ100 / AirPods Pro 3 / WF-1000XM6 等）は「静寂性（ANC強度）・通話品質・3台マルチポイント・音場表現」で確かな差が出るため、1時間あたりの差額（数円〜十数円）に納得できるかで選ぶと後悔が減ります。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              3. 当シミュレーターの計算前提条件
            </h3>
            <p className="mt-1.5">
              メーカー公称のイヤホン単体連続再生時間と、1日の再生時間・リチウムイオン電池の想定充電サイクル寿命（標準500回）から「年間サイクル数 → 想定寿命年数 → 使用年数分の必要台数」を算出し、「1台目本体価格＋買い替え想定コスト」を合算しています。実際の電池寿命は温度・急速充電頻度・ANCオン/オフ・片耳運用・セール価格により変動するため、目安値としてご活用ください。
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (category === "microwaves") {
    return (
      <section
        id="guide"
        aria-labelledby="guide-heading"
        className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="guide-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            電子レンジ・オーブンレンジの選び方・コスト比較ガイド
          </h2>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          <div>
            <h3 className="font-bold text-ink-primary">
              1. 電子レンジ選びで押さえるべき3つのポイント
            </h3>
            <p className="mt-1.5">
              電子レンジ・オーブンレンジは定期消耗品がほぼないため、実質総額（TCO）の大部分を「本体価格」が占めます。失敗しないためには、①オーブンやスチームを実際に使う頻度に合わせて「単機能・オーブン・スチーム」のタイプを割り切ること、②世帯人数と置ける棚のサイズ（奥行・放熱スペース）から庫内容量（〜20L / 21〜27L / 30L〜）を選ぶこと、③毎日の温めムラを左右するセンサー性能（温度／赤外線／64眼スピード・Wスキャン等）を確認することの3点が重要です。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              2. 単機能・オーブン・スチームの電気代と価格差
            </h3>
            <p className="mt-1.5">
              省エネ法に基づく年間消費電力量は、単機能レンジが約57〜60kWh/年、オーブンレンジ・スチームオーブンが約70〜74kWh/年と、実は電気代の差は年間300〜500円程度（7年間でも2,000〜3,500円前後）にとどまります。そのため長期の総コストは「本体価格の差」が支配的になりやすく、温め専用と割り切れる場合は単機能機（例：RE-TD186）や高コスパ27Lオーブン機（例：MRO-F6C）が総額で有利になります。一方、パン焼き・2段調理・過熱水蒸気を使う家庭では、型落ち価格帯で30L・2段機能を備えるモデル（MRO-W1C等）が満足度とコストのバランスに優れます。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              3. 当シミュレーターの計算前提条件
            </h3>
            <p className="mt-1.5">
              各メーカー公式仕様の年間消費電力量（省エネ法基準）に、使い方に応じた使用頻度係数（温め中心0.7倍／標準1.0倍／調理多め1.5倍など）と電気代単価・使用年数を掛けて電気代総額を算出し、本体参考価格と合算しています。無線LAN連携機能使用時の待機電力や、オーブン予熱・室温条件による変動は使用環境によって異なるため、目安値としてご活用ください。
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (category === "humidifiers") {
    return (
      <section
        id="guide"
        aria-labelledby="guide-heading"
        className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
          <h2
            id="guide-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            加湿器の選び方・方式ごとの損益分岐点ガイド
          </h2>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          <div>
            <h3 className="font-bold text-ink-primary">
              1. 加湿器選びで押さえるべき3つのポイント
            </h3>
            <p className="mt-1.5">
              加湿器選びでは、①設置する部屋の広さ（木造和室・プレハブ洋室の適用畳数）に見合った加湿能力（mL/h）を選ぶこと、②本体価格だけでなく3〜5年間の「電気代」と「フィルター・抗菌部品などの消耗品費」を合算した実質総額（TCO）で比べること、③就寝時の運転音（dB）や給水・掃除のしやすさ（フィルター有無・上部給水対応）を毎日の運用目線で確認することの3点が重要です。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              2. スチーム式・ハイブリッド式・気化式・超音波式の損益分岐点
            </h3>
            <p className="mt-1.5">
              スチーム式はフィルター不要で衛生面とお手入れの手軽さに優れる一方、加湿時300〜410Wと消費電力が高いため、1日8〜16時間の長時間運転を3〜5年続けると電気代だけで数万円に達します。これに対しヒーターレス気化式は強運転でも約8Wと省電力で、10年交換目安フィルター搭載機なら長時間運転ほど総額で逆転しやすくなります。ハイブリッド式は「標準運転」と「エコ運転（12〜24W）」で電気代が大きく変わるため、普段のエコ運用と毎シーズンの純正フィルター・トレイカバー代を含めて比較するのがポイントです。超音波式は本体・電気代・消耗品費ともに最安クラスですが、衛生維持のための毎日の水替えと定期洗浄が前提となります。
            </p>
          </div>

          <div>
            <h3 className="font-bold text-ink-primary">
              3. 当シミュレーターの計算前提条件
            </h3>
            <p className="mt-1.5">
              各メーカー公式仕様に記載された運転時消費電力（標準／エコ・静音）および純正消耗品の参考価格・公式交換目安をもとに、「本体参考価格＋使用年数分の純正消耗品費目安＋年間稼働時間（1日稼働時間×年間使用月数×30日）に応じた電気代」を1円単位で合算しています。スチーム式の湯沸かし立ち上げ時消費電力や室温・湿度変化による自動制御の増減は使用環境によって異なるため、目安値としてご活用ください。
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="guide"
      aria-labelledby="guide-heading"
      className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex items-center gap-2">
        <BookOpen className="h-4 w-4 shrink-0 text-accent-text" />
        <h2
          id="guide-heading"
          className="text-base font-bold text-ink-primary sm:text-lg"
        >
          プリンターの選び方・カートリッジ式とタンク式の損益分岐点ガイド
        </h2>
      </div>

      <div className="mt-4 space-y-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
        <div>
          <h3 className="font-bold text-ink-primary">
            1. プリンター選びで押さえるべき3つのポイント
          </h3>
          <p className="mt-1.5">
            家庭用・SOHO向けプリンター複合機は「本体が安い機種ほどインク代が高い」という価格構造になっているため、①本体価格だけで決めず3〜5年間の実質総額（本体＋インク代＋電気代）で比較すること、②月間の印刷枚数とモノクロ・カラーの比率から自分に合ったインク方式（標準カートリッジ／大容量カートリッジ／大容量タンク）を選ぶこと、③A3印刷・自動両面印刷・ADF（自動原稿送り装置）や本体サイズ・重量（約4kg〜20kg）など設置・業務上の必須条件を先に絞り込むことの3点が失敗しないコツです。
          </p>
        </div>

        <div>
          <h3 className="font-bold text-ink-primary">
            2. カートリッジ式と大容量タンク式の損益分岐点
          </h3>
          <p className="mt-1.5">
            本体1万円未満の標準カートリッジ機は、年賀状や手続き書類など「月10〜20枚以下」のライト利用であれば初期費用が圧倒的に安く、3年総額でも最安になりやすいのが特徴です。しかしA4カラー1枚あたり約16〜19円かかるため、学習プリントや在宅ワーク資料で月50〜100枚以上印刷すると、2〜3年以内に大容量カートリッジ機（ファーストタンク等）やボトル補充式の大容量タンク機（ギガタンク／エコタンク、A4カラー約1円前後）に総額で逆転されます。月150〜400枚以上刷る家庭・SOHOでは、本体価格が3〜7万円であってもタンク式を選ぶ方が長期的に数万円単位でお得になります。
          </p>
        </div>

        <div>
          <h3 className="font-bold text-ink-primary">
            3. 当シミュレーターの計算前提条件
          </h3>
          <p className="mt-1.5">
            各メーカー公式仕様で公表されているA4普通紙1枚あたりの税込インクコスト、印刷速度（ipm）、稼働時・待機時の消費電力（W）を基準に、「本体参考価格＋使用年数分のインク代＋常時待機（年8,760時間）を含む電気代」を1円単位で厳密に算出しています。実売価格や実際のインク消費量は印刷パターン・ヘッドクリーニング頻度により変動するため、各カードの「計算根拠」とリンク先の最新価格をあわせてご確認ください。
          </p>
        </div>
      </div>
    </section>
  );
}
