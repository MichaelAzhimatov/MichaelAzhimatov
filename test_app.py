import streamlit as st
import pandas as pd

st.set_page_config(page_title="Test App", page_icon="✅")

st.title("✅ It Works!")
st.write("If you can see this, Streamlit Cloud is working correctly.")

st.subheader("System Info")
st.write(f"Streamlit version: {st.__version__}")
st.write(f"Pandas version: {pd.__version__}")

# Test data
df = pd.DataFrame({
    'Item': ['Grey Goose', 'Titos', 'Jameson'],
    'Quantity': [5, 3, 7]
})

st.subheader("Test Data")
st.dataframe(df)

st.success("All systems operational!")
