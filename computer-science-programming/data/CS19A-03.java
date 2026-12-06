//Bojing - 2019 UIL A Packet - Solution
import static java.lang.System.*;
import java.io.*;
import java.util.*;
public class Bojing{
	public static void main(String [] args) throws IOException
	{
		Scanner f = new Scanner(new File("bojing.dat"));
		TreeMap<Integer,TreeSet<String>> list = new TreeMap<Integer,TreeSet<String>>();
		while(f.hasNext()){
			args = f.nextLine().split(" ");
			for(String s:args)
			{
				if(list.get(s.length()) == null)
				{
					list.put(s.length(),new TreeSet<String>());
					list.get(s.length()).add(s);
				}
				else{
					list.get(s.length()).add(s);
				}
			}
		}
		
		for(int x:list.keySet())
		{
			String ss = "";
			for(String s:list.get(x))
				ss+=s+" ";
			out.println(ss.trim());
		}	
	}
}