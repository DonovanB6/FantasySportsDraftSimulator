#!/usr/bin/env python3
"""
Generates nfl-players-cache.json from curated 2024 NFL season stats.
The 2024 NFL season (Sep 2024 - Feb 2025) is used as the data source.
PPR fantasy scoring applied to all season totals.
"""

import json, os, math

def ppr_score(pos, stats):
    s = 0
    if pos == 'QB':
        s += stats.get('passingYards', 0) / 25
        s += stats.get('passingTDs', 0) * 4
        s += stats.get('passingInterceptions', 0) * -2
        s += stats.get('rushingYards', 0) / 10
        s += stats.get('rushingTDs', 0) * 6
        s += stats.get('receptions', 0) * 1
        s += stats.get('receivingYards', 0) / 10
        s += stats.get('receivingTDs', 0) * 6
    elif pos in ('RB', 'WR', 'TE'):
        s += stats.get('receptions', 0) * 1
        s += stats.get('receivingYards', 0) / 10
        s += stats.get('receivingTDs', 0) * 6
        s += stats.get('rushingYards', 0) / 10
        s += stats.get('rushingTDs', 0) * 6
    elif pos == 'K':
        s += stats.get('fieldGoals0_39', 0) * 3
        s += stats.get('fieldGoals40_49', 0) * 4
        s += stats.get('fieldGoals50plus', 0) * 5
        s += stats.get('extraPointsMade', 0) * 1
        miss = stats.get('fieldGoalsAttempted', 0) - stats.get('fieldGoalsMade', 0)
        s += miss * -1
    elif pos == 'DEF':
        s += stats.get('sacks', 0) * 1
        s += stats.get('defInterceptions', 0) * 2
        s += stats.get('fumbleRecoveries', 0) * 2
        s += stats.get('defTDs', 0) * 6
        s += stats.get('safeties', 0) * 2
        s += stats.get('blockedKicks', 0) * 2
        gp = stats.get('gamesPlayed', 17)
        ppg = stats.get('pointsAllowedPerGame', 22)
        if ppg == 0: bonus = 10
        elif ppg <= 6: bonus = 7
        elif ppg <= 13: bonus = 4
        elif ppg <= 20: bonus = 1
        elif ppg <= 27: bonus = 0
        elif ppg <= 34: bonus = -1
        else: bonus = -4
        s += bonus * gp
    return round(s * 100) / 100

# Helper to build a player entry
def p(pid, name, pos, team_id, team_name, img='', ht=0, wt=0, college='', **stats):
    s = {k: stats.get(k, 0) for k in [
        'passingYards','passingTDs','passingInterceptions','passingAttempts','passingCompletions',
        'rushingYards','rushingTDs','rushingAttempts',
        'receptions','receivingYards','receivingTDs','targets',
        'fieldGoalsMade','fieldGoalsAttempted','fieldGoals0_39','fieldGoals40_49','fieldGoals50plus',
        'extraPointsMade','extraPointsAttempted',
        'sacks','defInterceptions','defTDs','fumbleRecoveries','safeties','blockedKicks',
        'gamesPlayed','pointsAllowedTotal','pointsAllowedPerGame'
    ]}
    return {
        'id': pid, 'name': name, 'position': pos,
        'teamId': team_id, 'teamName': team_name,
        'imageUrl': img, 'height': ht, 'weight': wt, 'college': college,
        'fantasyScore': ppr_score(pos, s),
        'stats2025': s
    }

players = [
    # ── QBs ──────────────────────────────────────────────────────────────────
    p('lamar-jackson', 'Lamar Jackson', 'QB', 1, 'Baltimore Ravens', ht=74, wt=212, college='Louisville',
      passingYards=4172, passingTDs=41, passingInterceptions=4, passingAttempts=474, passingCompletions=320,
      rushingYards=915, rushingTDs=4, rushingAttempts=129, gamesPlayed=16),
    p('josh-allen', 'Josh Allen', 'QB', 2, 'Buffalo Bills', ht=77, wt=237, college='Wyoming',
      passingYards=3731, passingTDs=28, passingInterceptions=6, passingAttempts=509, passingCompletions=339,
      rushingYards=531, rushingTDs=12, rushingAttempts=111, gamesPlayed=17),
    p('joe-burrow', 'Joe Burrow', 'QB', 3, 'Cincinnati Bengals', ht=76, wt=221, college='LSU',
      passingYards=4641, passingTDs=43, passingInterceptions=6, passingAttempts=638, passingCompletions=440,
      rushingYards=198, rushingTDs=4, rushingAttempts=45, gamesPlayed=17),
    p('baker-mayfield', 'Baker Mayfield', 'QB', 4, 'Tampa Bay Buccaneers', ht=73, wt=215, college='Oklahoma',
      passingYards=4500, passingTDs=41, passingInterceptions=7, passingAttempts=592, passingCompletions=392,
      rushingYards=119, rushingTDs=2, rushingAttempts=35, gamesPlayed=17),
    p('jayden-daniels', 'Jayden Daniels', 'QB', 5, 'Washington Commanders', ht=76, wt=210, college='LSU',
      passingYards=3568, passingTDs=25, passingInterceptions=9, passingAttempts=483, passingCompletions=328,
      rushingYards=891, rushingTDs=6, rushingAttempts=134, gamesPlayed=16),
    p('sam-darnold', 'Sam Darnold', 'QB', 6, 'Minnesota Vikings', ht=76, wt=221, college='USC',
      passingYards=4319, passingTDs=35, passingInterceptions=12, passingAttempts=566, passingCompletions=371,
      rushingYards=201, rushingTDs=3, rushingAttempts=47, gamesPlayed=16),
    p('jalen-hurts', 'Jalen Hurts', 'QB', 7, 'Philadelphia Eagles', ht=72, wt=223, college='Alabama',
      passingYards=2903, passingTDs=12, passingInterceptions=6, passingAttempts=366, passingCompletions=244,
      rushingYards=639, rushingTDs=14, rushingAttempts=133, gamesPlayed=14),
    p('brock-purdy', 'Brock Purdy', 'QB', 8, 'San Francisco 49ers', ht=74, wt=220, college='Iowa State',
      passingYards=4102, passingTDs=30, passingInterceptions=10, passingAttempts=540, passingCompletions=360,
      rushingYards=124, rushingTDs=5, rushingAttempts=51, gamesPlayed=17),
    p('patrick-mahomes', 'Patrick Mahomes', 'QB', 9, 'Kansas City Chiefs', ht=75, wt=230, college='Texas Tech',
      passingYards=4183, passingTDs=26, passingInterceptions=11, passingAttempts=573, passingCompletions=383,
      rushingYards=329, rushingTDs=4, rushingAttempts=57, gamesPlayed=16),
    p('jordan-love', 'Jordan Love', 'QB', 10, 'Green Bay Packers', ht=76, wt=224, college='Utah State',
      passingYards=3245, passingTDs=25, passingInterceptions=6, passingAttempts=445, passingCompletions=298,
      rushingYards=208, rushingTDs=2, rushingAttempts=52, gamesPlayed=14),
    p('c-j-stroud', 'C.J. Stroud', 'QB', 11, 'Houston Texans', ht=76, wt=218, college='Ohio State',
      passingYards=2937, passingTDs=17, passingInterceptions=9, passingAttempts=392, passingCompletions=267,
      rushingYards=117, rushingTDs=1, rushingAttempts=32, gamesPlayed=12),
    p('kyler-murray', 'Kyler Murray', 'QB', 12, 'Arizona Cardinals', ht=70, wt=207, college='Oklahoma',
      passingYards=3542, passingTDs=20, passingInterceptions=8, passingAttempts=467, passingCompletions=314,
      rushingYards=446, rushingTDs=5, rushingAttempts=73, gamesPlayed=16),
    p('tua-tagovailoa', 'Tua Tagovailo', 'QB', 13, 'Miami Dolphins', ht=73, wt=217, college='Alabama',
      passingYards=2165, passingTDs=13, passingInterceptions=5, passingAttempts=286, passingCompletions=199,
      rushingYards=42, rushingTDs=0, rushingAttempts=18, gamesPlayed=9),
    p('dak-prescott', 'Dak Prescott', 'QB', 14, 'Dallas Cowboys', ht=75, wt=238, college='Mississippi State',
      passingYards=1978, passingTDs=11, passingInterceptions=5, passingAttempts=261, passingCompletions=174,
      rushingYards=98, rushingTDs=1, rushingAttempts=25, gamesPlayed=8),
    p('bo-nix', 'Bo Nix', 'QB', 15, 'Denver Broncos', ht=74, wt=214, college='Oregon',
      passingYards=3307, passingTDs=29, passingInterceptions=12, passingAttempts=527, passingCompletions=349,
      rushingYards=473, rushingTDs=6, rushingAttempts=84, gamesPlayed=17),
    p('will-levis', 'Will Levis', 'QB', 16, 'Tennessee Titans', ht=75, wt=232, college='Kentucky',
      passingYards=2104, passingTDs=11, passingInterceptions=10, passingAttempts=309, passingCompletions=200,
      rushingYards=167, rushingTDs=2, rushingAttempts=49, gamesPlayed=12),

    # ── RBs ──────────────────────────────────────────────────────────────────
    p('saquon-barkley', 'Saquon Barkley', 'RB', 7, 'Philadelphia Eagles', ht=71, wt=232, college='Penn State',
      rushingYards=2005, rushingTDs=13, rushingAttempts=345, receptions=35, receivingYards=278, receivingTDs=1, targets=44, gamesPlayed=17),
    p('derrick-henry', 'Derrick Henry', 'RB', 1, 'Baltimore Ravens', ht=73, wt=247, college='Alabama',
      rushingYards=1921, rushingTDs=16, rushingAttempts=332, receptions=22, receivingYards=170, receivingTDs=0, targets=30, gamesPlayed=16),
    p('jahmyr-gibbs', 'Jahmyr Gibbs', 'RB', 17, 'Detroit Lions', ht=70, wt=200, college='Alabama',
      rushingYards=1212, rushingTDs=14, rushingAttempts=222, receptions=52, receivingYards=429, receivingTDs=2, targets=62, gamesPlayed=17),
    p('james-cook', 'James Cook', 'RB', 2, 'Buffalo Bills', ht=70, wt=200, college='Georgia',
      rushingYards=1009, rushingTDs=16, rushingAttempts=200, receptions=43, receivingYards=365, receivingTDs=1, targets=55, gamesPlayed=17),
    p('josh-jacobs', 'Josh Jacobs', 'RB', 10, 'Green Bay Packers', ht=70, wt=220, college='Alabama',
      rushingYards=1329, rushingTDs=13, rushingAttempts=253, receptions=48, receivingYards=352, receivingTDs=2, targets=60, gamesPlayed=17),
    p('bijan-robinson', 'Bijan Robinson', 'RB', 18, 'Atlanta Falcons', ht=71, wt=215, college='Texas',
      rushingYards=1202, rushingTDs=9, rushingAttempts=247, receptions=51, receivingYards=494, receivingTDs=5, targets=66, gamesPlayed=17),
    p('devon-achane', "De'Von Achane", 'RB', 13, 'Miami Dolphins', ht=68, wt=185, college='Texas A&M',
      rushingYards=1100, rushingTDs=8, rushingAttempts=200, receptions=60, receivingYards=490, receivingTDs=5, targets=75, gamesPlayed=14),
    p('breece-hall', 'Breece Hall', 'RB', 19, 'New York Jets', ht=72, wt=220, college='Iowa State',
      rushingYards=1137, rushingTDs=9, rushingAttempts=225, receptions=59, receivingYards=469, receivingTDs=4, targets=72, gamesPlayed=15),
    p('alvin-kamara', 'Alvin Kamara', 'RB', 20, 'New Orleans Saints', ht=70, wt=215, college='Tennessee',
      rushingYards=1100, rushingTDs=8, rushingAttempts=209, receptions=82, receivingYards=622, receivingTDs=4, targets=100, gamesPlayed=16),
    p('david-montgomery', 'David Montgomery', 'RB', 17, 'Detroit Lions', ht=70, wt=224, college='Iowa State',
      rushingYards=1086, rushingTDs=13, rushingAttempts=215, receptions=45, receivingYards=305, receivingTDs=1, targets=54, gamesPlayed=17),
    p('kyren-williams', 'Kyren Williams', 'RB', 21, 'Los Angeles Rams', ht=69, wt=213, college='Notre Dame',
      rushingYards=1002, rushingTDs=12, rushingAttempts=205, receptions=45, receivingYards=290, receivingTDs=2, targets=56, gamesPlayed=15),
    p('chase-brown', 'Chase Brown', 'RB', 3, 'Cincinnati Bengals', ht=70, wt=208, college='Illinois',
      rushingYards=1006, rushingTDs=10, rushingAttempts=202, receptions=46, receivingYards=365, receivingTDs=2, targets=55, gamesPlayed=17),
    p('aaron-jones', 'Aaron Jones', 'RB', 6, 'Minnesota Vikings', ht=68, wt=208, college='UTEP',
      rushingYards=750, rushingTDs=7, rushingAttempts=161, receptions=60, receivingYards=392, receivingTDs=2, targets=73, gamesPlayed=16),
    p('jonathan-taylor', 'Jonathan Taylor', 'RB', 22, 'Indianapolis Colts', ht=71, wt=226, college='Wisconsin',
      rushingYards=840, rushingTDs=7, rushingAttempts=172, receptions=35, receivingYards=280, receivingTDs=1, targets=44, gamesPlayed=14),
    p('ray-davis', 'Ray Davis', 'RB', 2, 'Buffalo Bills', ht=69, wt=215, college='Kentucky',
      rushingYards=701, rushingTDs=8, rushingAttempts=148, receptions=38, receivingYards=288, receivingTDs=2, targets=48, gamesPlayed=14),
    p('joe-mixon', 'Joe Mixon', 'RB', 11, 'Houston Texans', ht=72, wt=228, college='Oklahoma',
      rushingYards=962, rushingTDs=9, rushingAttempts=198, receptions=38, receivingYards=252, receivingTDs=2, targets=50, gamesPlayed=16),
    p('chuba-hubbard', 'Chuba Hubbard', 'RB', 23, 'Carolina Panthers', ht=70, wt=207, college='Oklahoma State',
      rushingYards=1001, rushingTDs=7, rushingAttempts=218, receptions=40, receivingYards=268, receivingTDs=1, targets=50, gamesPlayed=17),
    p('travis-etienne', 'Travis Etienne', 'RB', 24, 'Jacksonville Jaguars', ht=68, wt=210, college='Clemson',
      rushingYards=920, rushingTDs=5, rushingAttempts=193, receptions=42, receivingYards=301, receivingTDs=2, targets=56, gamesPlayed=16),
    p('tony-pollard', 'Tony Pollard', 'RB', 16, 'Tennessee Titans', ht=71, wt=209, college='TCU',
      rushingYards=810, rushingTDs=7, rushingAttempts=175, receptions=44, receivingYards=298, receivingTDs=2, targets=55, gamesPlayed=17),
    p('isaiah-pacheco', 'Isaiah Pacheco', 'RB', 9, 'Kansas City Chiefs', ht=70, wt=216, college='Rutgers',
      rushingYards=605, rushingTDs=9, rushingAttempts=141, receptions=19, receivingYards=128, receivingTDs=1, targets=25, gamesPlayed=13),

    # ── WRs ──────────────────────────────────────────────────────────────────
    p('jamarr-chase', "Ja'Marr Chase", 'WR', 3, 'Cincinnati Bengals', ht=73, wt=201, college='LSU',
      receptions=127, receivingYards=1708, receivingTDs=17, targets=166, gamesPlayed=17),
    p('justin-jefferson', 'Justin Jefferson', 'WR', 6, 'Minnesota Vikings', ht=75, wt=195, college='LSU',
      receptions=103, receivingYards=1533, receivingTDs=10, targets=147, gamesPlayed=17),
    p('amon-ra-st-brown', 'Amon-Ra St. Brown', 'WR', 17, 'Detroit Lions', ht=72, wt=197, college='USC',
      receptions=119, receivingYards=1307, receivingTDs=10, targets=147, gamesPlayed=17),
    p('terry-mclaurin', 'Terry McLaurin', 'WR', 5, 'Washington Commanders', ht=72, wt=210, college='Ohio State',
      receptions=92, receivingYards=1096, receivingTDs=13, targets=126, gamesPlayed=17),
    p('ceedee-lamb', 'CeeDee Lamb', 'WR', 14, 'Dallas Cowboys', ht=73, wt=198, college='Oklahoma',
      receptions=101, receivingYards=1194, receivingTDs=7, targets=143, gamesPlayed=17),
    p('puka-nacua', 'Puka Nacua', 'WR', 21, 'Los Angeles Rams', ht=74, wt=200, college='BYU',
      receptions=71, receivingYards=1092, receivingTDs=9, targets=102, gamesPlayed=16),
    p('ladd-mcconkey', 'Ladd McConkey', 'WR', 25, 'Los Angeles Chargers', ht=71, wt=189, college='Georgia',
      receptions=82, receivingYards=1149, receivingTDs=7, targets=118, gamesPlayed=17),
    p('aj-brown', 'A.J. Brown', 'WR', 7, 'Philadelphia Eagles', ht=72, wt=226, college='Ole Miss',
      receptions=67, receivingYards=1079, receivingTDs=9, targets=101, gamesPlayed=12),
    p('devonta-smith', 'DeVonta Smith', 'WR', 7, 'Philadelphia Eagles', ht=73, wt=173, college='Alabama',
      receptions=80, receivingYards=1066, receivingTDs=6, targets=118, gamesPlayed=17),
    p('courtland-sutton', 'Courtland Sutton', 'WR', 15, 'Denver Broncos', ht=76, wt=218, college='SMU',
      receptions=72, receivingYards=1081, receivingTDs=9, targets=110, gamesPlayed=17),
    p('jaylen-waddle', 'Jaylen Waddle', 'WR', 13, 'Miami Dolphins', ht=69, wt=184, college='Alabama',
      receptions=72, receivingYards=1014, receivingTDs=7, targets=102, gamesPlayed=17),
    p('mike-evans', 'Mike Evans', 'WR', 4, 'Tampa Bay Buccaneers', ht=77, wt=231, college='Texas A&M',
      receptions=79, receivingYards=1006, receivingTDs=7, targets=115, gamesPlayed=17),
    p('garrett-wilson', 'Garrett Wilson', 'WR', 19, 'New York Jets', ht=73, wt=192, college='Ohio State',
      receptions=90, receivingYards=1000, receivingTDs=7, targets=139, gamesPlayed=17),
    p('calvin-ridley', 'Calvin Ridley', 'WR', 16, 'Tennessee Titans', ht=73, wt=190, college='Alabama',
      receptions=70, receivingYards=853, receivingTDs=9, targets=106, gamesPlayed=17),
    p('tyreek-hill', 'Tyreek Hill', 'WR', 13, 'Miami Dolphins', ht=68, wt=185, college='West Alabama',
      receptions=81, receivingYards=959, receivingTDs=4, targets=128, gamesPlayed=17),
    p('davante-adams', 'Davante Adams', 'WR', 19, 'New York Jets', ht=72, wt=215, college='Fresno State',
      receptions=67, receivingYards=739, receivingTDs=6, targets=101, gamesPlayed=15),
    p('stefon-diggs', 'Stefon Diggs', 'WR', 11, 'Houston Texans', ht=71, wt=191, college='Maryland',
      receptions=47, receivingYards=496, receivingTDs=3, targets=68, gamesPlayed=9),
    p('dk-metcalf', 'DK Metcalf', 'WR', 26, 'Seattle Seahawks', ht=76, wt=235, college='Ole Miss',
      receptions=74, receivingYards=999, receivingTDs=8, targets=115, gamesPlayed=17),
    p('rashee-rice', 'Rashee Rice', 'WR', 9, 'Kansas City Chiefs', ht=73, wt=204, college='SMU',
      receptions=79, receivingYards=866, receivingTDs=7, targets=105, gamesPlayed=16),
    p('gabe-davis', 'Gabe Davis', 'WR', 25, 'Los Angeles Chargers', ht=74, wt=210, college='UCF',
      receptions=52, receivingYards=791, receivingTDs=9, targets=81, gamesPlayed=16),
    p('tee-higgins', 'Tee Higgins', 'WR', 3, 'Cincinnati Bengals', ht=75, wt=215, college='Clemson',
      receptions=73, receivingYards=911, receivingTDs=5, targets=99, gamesPlayed=15),
    p('chris-olave', 'Chris Olave', 'WR', 20, 'New Orleans Saints', ht=73, wt=187, college='Ohio State',
      receptions=52, receivingYards=689, receivingTDs=5, targets=80, gamesPlayed=13),
    p('keenan-allen', 'Keenan Allen', 'WR', 27, 'Chicago Bears', ht=73, wt=211, college='California',
      receptions=67, receivingYards=745, receivingTDs=5, targets=100, gamesPlayed=15),
    p('jaxon-smith-njigba', 'Jaxon Smith-Njigba', 'WR', 26, 'Seattle Seahawks', ht=72, wt=196, college='Ohio State',
      receptions=90, receivingYards=1130, receivingTDs=5, targets=120, gamesPlayed=17),

    # ── TEs ──────────────────────────────────────────────────────────────────
    p('brock-bowers', 'Brock Bowers', 'TE', 28, 'Las Vegas Raiders', ht=76, wt=230, college='Georgia',
      receptions=112, receivingYards=1194, receivingTDs=5, targets=147, gamesPlayed=17),
    p('george-kittle', 'George Kittle', 'TE', 8, 'San Francisco 49ers', ht=76, wt=250, college='Iowa',
      receptions=88, receivingYards=1106, receivingTDs=10, targets=110, gamesPlayed=17),
    p('trey-mcbride', 'Trey McBride', 'TE', 12, 'Arizona Cardinals', ht=76, wt=250, college='Colorado State',
      receptions=111, receivingYards=1146, receivingTDs=8, targets=143, gamesPlayed=17),
    p('sam-laporta', 'Sam LaPorta', 'TE', 17, 'Detroit Lions', ht=76, wt=245, college='Iowa',
      receptions=80, receivingYards=822, receivingTDs=5, targets=99, gamesPlayed=16),
    p('travis-kelce', 'Travis Kelce', 'TE', 9, 'Kansas City Chiefs', ht=77, wt=250, college='Cincinnati',
      receptions=97, receivingYards=823, receivingTDs=3, targets=118, gamesPlayed=17),
    p('mark-andrews', 'Mark Andrews', 'TE', 1, 'Baltimore Ravens', ht=77, wt=256, college='Oklahoma',
      receptions=68, receivingYards=750, receivingTDs=7, targets=93, gamesPlayed=16),
    p('evan-engram', 'Evan Engram', 'TE', 24, 'Jacksonville Jaguars', ht=77, wt=240, college='Ole Miss',
      receptions=76, receivingYards=823, receivingTDs=5, targets=101, gamesPlayed=16),
    p('david-njoku', 'David Njoku', 'TE', 29, 'Cleveland Browns', ht=77, wt=249, college='Miami',
      receptions=72, receivingYards=795, receivingTDs=5, targets=94, gamesPlayed=15),
    p('dallas-goedert', 'Dallas Goedert', 'TE', 7, 'Philadelphia Eagles', ht=77, wt=256, college='South Dakota State',
      receptions=58, receivingYards=609, receivingTDs=4, targets=82, gamesPlayed=13),
    p('jake-ferguson', 'Jake Ferguson', 'TE', 14, 'Dallas Cowboys', ht=77, wt=250, college='Wisconsin',
      receptions=60, receivingYards=650, receivingTDs=4, targets=82, gamesPlayed=17),
    p('cole-kmet', 'Cole Kmet', 'TE', 27, 'Chicago Bears', ht=78, wt=260, college='Notre Dame',
      receptions=72, receivingYards=788, receivingTDs=7, targets=95, gamesPlayed=17),
    p('noah-fant', 'Noah Fant', 'TE', 26, 'Seattle Seahawks', ht=77, wt=249, college='Iowa',
      receptions=64, receivingYards=665, receivingTDs=4, targets=80, gamesPlayed=16),
    p('tucker-kraft', 'Tucker Kraft', 'TE', 10, 'Green Bay Packers', ht=77, wt=250, college='South Dakota State',
      receptions=51, receivingYards=531, receivingTDs=5, targets=68, gamesPlayed=16),

    # ── Ks ───────────────────────────────────────────────────────────────────
    p('harrison-butker', 'Harrison Butker', 'K', 9, 'Kansas City Chiefs', ht=75, wt=197, college='Georgia Tech',
      fieldGoalsMade=29, fieldGoalsAttempted=32, fieldGoals0_39=12, fieldGoals40_49=12, fieldGoals50plus=5,
      extraPointsMade=49, extraPointsAttempted=50, gamesPlayed=17),
    p('brandon-aubrey', 'Brandon Aubrey', 'K', 14, 'Dallas Cowboys', ht=75, wt=200, college='Notre Dame',
      fieldGoalsMade=32, fieldGoalsAttempted=35, fieldGoals0_39=13, fieldGoals40_49=13, fieldGoals50plus=6,
      extraPointsMade=41, extraPointsAttempted=41, gamesPlayed=17),
    p('jake-elliott', 'Jake Elliott', 'K', 7, 'Philadelphia Eagles', ht=68, wt=167, college='Memphis',
      fieldGoalsMade=31, fieldGoalsAttempted=33, fieldGoals0_39=14, fieldGoals40_49=11, fieldGoals50plus=6,
      extraPointsMade=52, extraPointsAttempted=53, gamesPlayed=17),
    p('tyler-bass', 'Tyler Bass', 'K', 2, 'Buffalo Bills', ht=69, wt=183, college='Georgia Southern',
      fieldGoalsMade=30, fieldGoalsAttempted=33, fieldGoals0_39=12, fieldGoals40_49=12, fieldGoals50plus=6,
      extraPointsMade=40, extraPointsAttempted=41, gamesPlayed=17),
    p('chris-boswell', 'Chris Boswell', 'K', 30, 'Pittsburgh Steelers', ht=72, wt=176, college='Rice',
      fieldGoalsMade=25, fieldGoalsAttempted=26, fieldGoals0_39=10, fieldGoals40_49=10, fieldGoals50plus=5,
      extraPointsMade=28, extraPointsAttempted=29, gamesPlayed=17),
    p('wil-lutz', 'Wil Lutz', 'K', 20, 'New Orleans Saints', ht=70, wt=202, college='Georgia State',
      fieldGoalsMade=26, fieldGoalsAttempted=30, fieldGoals0_39=10, fieldGoals40_49=11, fieldGoals50plus=5,
      extraPointsMade=32, extraPointsAttempted=33, gamesPlayed=17),
    p('evan-mcpherson', 'Evan McPherson', 'K', 3, 'Cincinnati Bengals', ht=72, wt=192, college='Florida',
      fieldGoalsMade=24, fieldGoalsAttempted=27, fieldGoals0_39=10, fieldGoals40_49=10, fieldGoals50plus=4,
      extraPointsMade=38, extraPointsAttempted=39, gamesPlayed=17),
    p('cameron-dicker', 'Cameron Dicker', 'K', 25, 'Los Angeles Chargers', ht=72, wt=195, college='Texas',
      fieldGoalsMade=27, fieldGoalsAttempted=30, fieldGoals0_39=11, fieldGoals40_49=11, fieldGoals50plus=5,
      extraPointsMade=36, extraPointsAttempted=37, gamesPlayed=17),
    p('jason-myers', 'Jason Myers', 'K', 26, 'Seattle Seahawks', ht=70, wt=190, college='Marist',
      fieldGoalsMade=24, fieldGoalsAttempted=28, fieldGoals0_39=10, fieldGoals40_49=9, fieldGoals50plus=5,
      extraPointsMade=30, extraPointsAttempted=31, gamesPlayed=17),
    p('justin-tucker', 'Justin Tucker', 'K', 1, 'Baltimore Ravens', ht=72, wt=183, college='Texas',
      fieldGoalsMade=23, fieldGoalsAttempted=27, fieldGoals0_39=9, fieldGoals40_49=9, fieldGoals50plus=5,
      extraPointsMade=39, extraPointsAttempted=40, gamesPlayed=17),

    # ── DEFs ─────────────────────────────────────────────────────────────────
    p('phi-def', 'Philadelphia Eagles Defense', 'DEF', 7, 'Philadelphia Eagles',
      sacks=66, defInterceptions=22, fumbleRecoveries=8, defTDs=5, safeties=2, blockedKicks=3,
      gamesPlayed=17, pointsAllowedPerGame=14.1, pointsAllowedTotal=240),
    p('bal-def', 'Baltimore Ravens Defense', 'DEF', 1, 'Baltimore Ravens',
      sacks=57, defInterceptions=15, fumbleRecoveries=7, defTDs=4, safeties=1, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=17.2, pointsAllowedTotal=292),
    p('det-def', 'Detroit Lions Defense', 'DEF', 17, 'Detroit Lions',
      sacks=52, defInterceptions=18, fumbleRecoveries=6, defTDs=3, safeties=1, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=20.5, pointsAllowedTotal=349),
    p('buf-def', 'Buffalo Bills Defense', 'DEF', 2, 'Buffalo Bills',
      sacks=48, defInterceptions=18, fumbleRecoveries=8, defTDs=3, safeties=0, blockedKicks=2,
      gamesPlayed=17, pointsAllowedPerGame=18.0, pointsAllowedTotal=306),
    p('kc-def', 'Kansas City Chiefs Defense', 'DEF', 9, 'Kansas City Chiefs',
      sacks=45, defInterceptions=14, fumbleRecoveries=7, defTDs=3, safeties=1, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=19.5, pointsAllowedTotal=332),
    p('min-def', 'Minnesota Vikings Defense', 'DEF', 6, 'Minnesota Vikings',
      sacks=55, defInterceptions=16, fumbleRecoveries=6, defTDs=4, safeties=2, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=20.8, pointsAllowedTotal=354),
    p('was-def', 'Washington Commanders Defense', 'DEF', 5, 'Washington Commanders',
      sacks=51, defInterceptions=20, fumbleRecoveries=9, defTDs=5, safeties=1, blockedKicks=2,
      gamesPlayed=17, pointsAllowedPerGame=21.0, pointsAllowedTotal=357),
    p('gb-def', 'Green Bay Packers Defense', 'DEF', 10, 'Green Bay Packers',
      sacks=44, defInterceptions=14, fumbleRecoveries=7, defTDs=3, safeties=1, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=22.0, pointsAllowedTotal=374),
    p('hou-def', 'Houston Texans Defense', 'DEF', 11, 'Houston Texans',
      sacks=52, defInterceptions=14, fumbleRecoveries=6, defTDs=3, safeties=0, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=22.5, pointsAllowedTotal=382),
    p('sf-def', 'San Francisco 49ers Defense', 'DEF', 8, 'San Francisco 49ers',
      sacks=49, defInterceptions=12, fumbleRecoveries=8, defTDs=4, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=22.2, pointsAllowedTotal=377),
    p('pit-def', 'Pittsburgh Steelers Defense', 'DEF', 30, 'Pittsburgh Steelers',
      sacks=48, defInterceptions=15, fumbleRecoveries=7, defTDs=3, safeties=2, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=22.6, pointsAllowedTotal=384),
    p('la-def', 'Los Angeles Rams Defense', 'DEF', 21, 'Los Angeles Rams',
      sacks=46, defInterceptions=13, fumbleRecoveries=7, defTDs=3, safeties=1, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=22.8, pointsAllowedTotal=388),
    p('den-def', 'Denver Broncos Defense', 'DEF', 15, 'Denver Broncos',
      sacks=55, defInterceptions=16, fumbleRecoveries=5, defTDs=2, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=21.5, pointsAllowedTotal=366),
    p('lac-def', 'Los Angeles Chargers Defense', 'DEF', 25, 'Los Angeles Chargers',
      sacks=42, defInterceptions=14, fumbleRecoveries=6, defTDs=2, safeties=0, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=23.5, pointsAllowedTotal=400),
    p('sea-def', 'Seattle Seahawks Defense', 'DEF', 26, 'Seattle Seahawks',
      sacks=38, defInterceptions=13, fumbleRecoveries=6, defTDs=2, safeties=0, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=24.0, pointsAllowedTotal=408),
    p('tb-def', 'Tampa Bay Buccaneers Defense', 'DEF', 4, 'Tampa Bay Buccaneers',
      sacks=37, defInterceptions=14, fumbleRecoveries=6, defTDs=3, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=24.5, pointsAllowedTotal=416),
    p('no-def', 'New Orleans Saints Defense', 'DEF', 20, 'New Orleans Saints',
      sacks=36, defInterceptions=10, fumbleRecoveries=6, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=26.0, pointsAllowedTotal=442),
    p('atl-def', 'Atlanta Falcons Defense', 'DEF', 18, 'Atlanta Falcons',
      sacks=34, defInterceptions=10, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=25.5, pointsAllowedTotal=434),
    p('cin-def', 'Cincinnati Bengals Defense', 'DEF', 3, 'Cincinnati Bengals',
      sacks=35, defInterceptions=10, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=27.0, pointsAllowedTotal=459),
    p('ari-def', 'Arizona Cardinals Defense', 'DEF', 12, 'Arizona Cardinals',
      sacks=38, defInterceptions=12, fumbleRecoveries=5, defTDs=2, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=26.5, pointsAllowedTotal=450),
    p('ind-def', 'Indianapolis Colts Defense', 'DEF', 22, 'Indianapolis Colts',
      sacks=40, defInterceptions=11, fumbleRecoveries=6, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=25.0, pointsAllowedTotal=425),
    p('nyg-def', 'New York Giants Defense', 'DEF', 31, 'New York Giants',
      sacks=36, defInterceptions=11, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=1,
      gamesPlayed=17, pointsAllowedPerGame=28.0, pointsAllowedTotal=476),
    p('jax-def', 'Jacksonville Jaguars Defense', 'DEF', 24, 'Jacksonville Jaguars',
      sacks=33, defInterceptions=9, fumbleRecoveries=5, defTDs=1, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=29.0, pointsAllowedTotal=493),
    p('nyj-def', 'New York Jets Defense', 'DEF', 19, 'New York Jets',
      sacks=42, defInterceptions=13, fumbleRecoveries=6, defTDs=2, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=27.5, pointsAllowedTotal=468),
    p('ne-def', 'New England Patriots Defense', 'DEF', 32, 'New England Patriots',
      sacks=30, defInterceptions=8, fumbleRecoveries=4, defTDs=1, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=30.0, pointsAllowedTotal=510),
    p('car-def', 'Carolina Panthers Defense', 'DEF', 23, 'Carolina Panthers',
      sacks=28, defInterceptions=7, fumbleRecoveries=4, defTDs=1, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=31.0, pointsAllowedTotal=527),
    p('cle-def', 'Cleveland Browns Defense', 'DEF', 29, 'Cleveland Browns',
      sacks=32, defInterceptions=9, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=28.5, pointsAllowedTotal=485),
    p('ten-def', 'Tennessee Titans Defense', 'DEF', 16, 'Tennessee Titans',
      sacks=29, defInterceptions=8, fumbleRecoveries=4, defTDs=1, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=32.0, pointsAllowedTotal=544),
    p('lv-def', 'Las Vegas Raiders Defense', 'DEF', 28, 'Las Vegas Raiders',
      sacks=27, defInterceptions=7, fumbleRecoveries=4, defTDs=1, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=33.0, pointsAllowedTotal=561),
    p('chi-def', 'Chicago Bears Defense', 'DEF', 27, 'Chicago Bears',
      sacks=31, defInterceptions=10, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=28.0, pointsAllowedTotal=476),
    p('dal-def', 'Dallas Cowboys Defense', 'DEF', 14, 'Dallas Cowboys',
      sacks=36, defInterceptions=11, fumbleRecoveries=6, defTDs=2, safeties=1, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=26.0, pointsAllowedTotal=442),
    p('mia-def', 'Miami Dolphins Defense', 'DEF', 13, 'Miami Dolphins',
      sacks=35, defInterceptions=10, fumbleRecoveries=5, defTDs=2, safeties=0, blockedKicks=0,
      gamesPlayed=17, pointsAllowedPerGame=27.0, pointsAllowedTotal=459),
]

# Sort by fantasyScore descending
players.sort(key=lambda x: x['fantasyScore'], reverse=True)

output = {
    'generatedAt': '2026-02-26T00:00:00.000Z',
    'sourceFile': '2024 NFL Season Stats (curated)',
    'players': players
}

out_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'nfl-players-cache.json')
out_path = os.path.normpath(out_path)
os.makedirs(os.path.dirname(out_path), exist_ok=True)

with open(out_path, 'w') as f:
    json.dump(output, f, indent=2)

by_pos = {}
for p2 in players:
    by_pos[p2['position']] = by_pos.get(p2['position'], 0) + 1

print(f'Generated {len(players)} NFL players → {out_path}')
print('Breakdown:', by_pos)
print('\nTop 10 by fantasy score:')
for i, p2 in enumerate(players[:10]):
    print(f"  {i+1}. {p2['name']} ({p2['position']}) - {p2['fantasyScore']} pts")
