# Malaysia CPI Observatory

Published at https://faridamuttalib.github.io/CPI/ with three tabs: National CPI, CPI by state, Item price explorer. The separate CPISTATES repository and website are retained unchanged.

## Automatic updates
GitHub Actions checks DOSM daily at 14:17 Malaysia time. It downloads national CPI at 2, 3 and 5 digits, state CPI, the MCOICOP dictionary, and public item-price workbooks from the DOSM Drive folder. The CSV endpoints are the official CSV equivalents of DOSM's Parquet datasets. New data is built in isolation; schema, duplicates, Malaysia coverage, latest-period consistency and historical preservation are checked before replacing published data. Failed updates preserve the previous version. Run `Refresh monthly data` manually from Actions when needed.

After a successful refresh, `Publish dashboard to GitHub Pages` deploys the dist folder. Repository variable ENABLE_PAGES must be true and Pages source must be GitHub Actions.

## Interpretation
National indices use 2010=100. Weights are fixed reference weights from the original national dashboard, not automatically updated weights. Contributions calculated from these weights are approximate, not DOSM's official contribution series. New classes without reference weights display unavailable weights. The national annual state table is retained as a historical reference through 2025.

The item-price explorer covers January 2019 onward where observations exist, includes Malaysia, and explains new items and definition/unit changes. It avoids connecting incompatible definitions or computing changes across them. Missing observations remain missing. CPI indices and RM item prices are separate measures.

Item price JSON is distributed as deterministic gzip to reduce loading time. Modern browsers support the native DecompressionStream API used to read it. The uncompressed build file is ignored by Git.

## Local build
Python 3.12 and `pip install -r requirements.txt`, then `python refresh.py`. Serve `dist` with `python -m http.server --directory dist 8000` (opening index.html directly does not support fetch).

Sources: https://open.dosm.gov.my/ and https://drive.google.com/drive/folders/1WI1UGcwgFKXJdqe08WI5sQTxRSI-ok33
