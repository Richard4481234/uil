import java.io.*;
import static java.lang.System.*;
import java.lang.*;
import java.util.*;
import java.math.*;
import java.text.*;
public class Johnson {
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("johnson.dat"));
		int times = file.nextInt();
		file.nextLine();
		while(times-- > 0) {
			String s = file.nextLine().trim().replaceAll("[^\\[\\]\\}\\{\\(\\)]+","");
			boolean b = isBalanced(s);
			if(b)
				System.out.println("Johnson and Johnson");
			else
				System.out.println("Invalid Johnsons");
		}
	}
	
	public static boolean isBalanced(String s) {
        Stack<Character> st = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') 
                st.push(c);
            else if (c == ')' || c == '}' || c == ']') {
                if (st.isEmpty()) return false; 
                char top = st.peek();
                if ((c == ')' && top != '(') ||
                    (c == '}' && top != '{') ||
                    (c == ']' && top != '[')) {
                    return false;
                }
                st.pop(); 
            }
        }
        return st.isEmpty(); 
    }
	
	public static void main(String[]args)throws Exception{
		new Johnson().run();
	}
}
